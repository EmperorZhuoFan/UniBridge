
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user, require_roles
from app.schemas.academic import (
    AssignmentCreate,
    SubmissionCreate,
    GradeCreate,
    AttendanceCreate,
    AnnouncementCreate,
    MaterialCreate,
)

router = APIRouter(
    prefix="/academic",
    tags=["Academic Management"],
)


def check_course_access(db, course_id, user):
    """Check whether a professor manages the course."""

    result = db.execute(
        text("""
            SELECT course_id
            FROM courses
            WHERE course_id = :course_id
              AND professor_code = :user_code
        """),
        {
            "course_id": course_id,
            "user_code": user["user_code"],
        },
    ).first()

    if not result:
        raise HTTPException(403, "You do not manage this course.")


def check_student_enrollment(db, course_id, user_code):
    """Check whether a student is enrolled in a course."""

    result = db.execute(
        text("""
            SELECT enrollment_id
            FROM course_enrollments
            WHERE course_id = :course_id
              AND student_code = :user_code
        """),
        {
            "course_id": course_id,
            "user_code": user_code,
        },
    ).first()

    if not result:
        raise HTTPException(403, "You are not enrolled in this course.")


# ==========================
# Assignments
# ==========================

@router.get("/assignments")
def get_assignments(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve assignments according to user role."""

    query = """
        SELECT a.*
        FROM assignments a
    """

    if user["role"] == "student":
        query += """
            JOIN course_enrollments e
              ON e.course_id = a.course_id
            WHERE e.student_code = :user_code
        """

    elif user["role"] == "professor":
        query += """
            JOIN courses c ON c.course_id = a.course_id
            WHERE c.professor_code = :user_code
        """

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY a.due_date"),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/assignments", status_code=201)
def create_assignment(
    data: AssignmentCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("professor", "admin", "superadmin")),
):
    """Create an assignment for a course."""

    if user["role"] == "professor":
        check_course_access(db, data.course_id, user)

    result = db.execute(
        text("""
            INSERT INTO assignments (
                course_id, title, description, due_date
            )
            VALUES (
                :course_id, :title, :description, :due_date
            )
            RETURNING *
        """),
        data.model_dump(),
    ).mappings().first()

    db.commit()
    return dict(result)


# ==========================
# Submissions
# ==========================

@router.get("/submissions/{assignment_id}")
def get_submissions(
    assignment_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve submissions for an assignment."""

    assignment = db.execute(
        text("""
            SELECT course_id FROM assignments
            WHERE assignment_id = :assignment_id
        """),
        {"assignment_id": assignment_id},
    ).first()

    if not assignment:
        raise HTTPException(404, "Assignment not found.")

    if user["role"] == "professor":
        check_course_access(db, assignment.course_id, user)

    elif user["role"] == "student":
        check_student_enrollment(
            db, assignment.course_id, user["user_code"]
        )
        results = db.execute(
            text("""
                SELECT * FROM submissions
                WHERE assignment_id = :assignment_id
                  AND student_code = :user_code
            """),
            {
                "assignment_id": assignment_id,
                "user_code": user["user_code"],
            },
        ).mappings().all()

        return [dict(row) for row in results]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text("""
            SELECT * FROM submissions
            WHERE assignment_id = :assignment_id
            ORDER BY submitted_at
        """),
        {"assignment_id": assignment_id},
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/submissions", status_code=201)
def create_submission(
    data: SubmissionCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("student")),
):
    """Submit work for an assignment."""

    assignment = db.execute(
        text("""
            SELECT course_id FROM assignments
            WHERE assignment_id = :assignment_id
        """),
        {"assignment_id": data.assignment_id},
    ).first()

    if not assignment:
        raise HTTPException(404, "Assignment not found.")

    check_student_enrollment(
        db, assignment.course_id, user["user_code"]
    )

    try:
        result = db.execute(
            text("""
                INSERT INTO submissions (
                    assignment_id,
                    student_code,
                    submission_text,
                    file_url
                )
                VALUES (
                    :assignment_id,
                    :student_code,
                    :submission_text,
                    :file_url
                )
                RETURNING *
            """),
            {
                **data.model_dump(),
                "student_code": user["user_code"],
            },
        ).mappings().first()

        db.commit()
        return dict(result)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "You have already submitted this assignment."
        )


# ==========================
# Grades
# ==========================

@router.get("/grades")
def get_grades(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve grades according to user role."""

    query = "SELECT * FROM grades"
    params = {}

    if user["role"] == "student":
        query += " WHERE student_code = :user_code"
        params["user_code"] = user["user_code"]

    elif user["role"] == "professor":
        query += """
            WHERE course_id IN (
                SELECT course_id FROM courses
                WHERE professor_code = :user_code
            )
        """
        params["user_code"] = user["user_code"]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY grade_id"),
        params,
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/grades", status_code=201)
def create_grade(
    data: GradeCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("professor", "admin", "superadmin")),
):
    """Record a student's grade."""

    if user["role"] == "professor":
        check_course_access(db, data.course_id, user)

    check_student_enrollment(
        db, data.course_id, data.student_code
    )

    result = db.execute(
        text("""
            INSERT INTO grades (
                student_code,
                course_id,
                grade,
                assessment_name
            )
            VALUES (
                :student_code,
                :course_id,
                :grade,
                :assessment_name
            )
            RETURNING *
        """),
        data.model_dump(),
    ).mappings().first()

    db.commit()
    return dict(result)


# ==========================
# Attendance
# ==========================

@router.get("/attendance")
def get_attendance(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve attendance according to user role."""

    query = "SELECT * FROM attendance"
    params = {}

    if user["role"] == "student":
        query += " WHERE student_code = :user_code"
        params["user_code"] = user["user_code"]

    elif user["role"] == "professor":
        query += """
            WHERE course_id IN (
                SELECT course_id FROM courses
                WHERE professor_code = :user_code
            )
        """
        params["user_code"] = user["user_code"]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY attendance_date DESC"),
        params,
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/attendance", status_code=201)
def record_attendance(
    data: AttendanceCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("professor", "admin", "superadmin")),
):
    """Record student attendance."""

    if user["role"] == "professor":
        check_course_access(db, data.course_id, user)

    check_student_enrollment(
        db, data.course_id, data.student_code
    )

    try:
        result = db.execute(
            text("""
                INSERT INTO attendance (
                    student_code,
                    course_id,
                    attendance_date,
                    status
                )
                VALUES (
                    :student_code,
                    :course_id,
                    :attendance_date,
                    :status
                )
                RETURNING *
            """),
            data.model_dump(),
        ).mappings().first()

        db.commit()
        return dict(result)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "Attendance has already been recorded for this date."
        )


# ==========================
# Announcements
# ==========================

@router.get("/announcements")
def get_announcements(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve announcements."""

    query = "SELECT * FROM announcements"
    params = {}

    if user["role"] == "student":
        query += """
            WHERE course_id IN (
                SELECT course_id FROM course_enrollments
                WHERE student_code = :user_code
            )
        """
        params["user_code"] = user["user_code"]

    elif user["role"] == "professor":
        query += """
            WHERE course_id IN (
                SELECT course_id FROM courses
                WHERE professor_code = :user_code
            )
        """
        params["user_code"] = user["user_code"]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY created_at DESC"),
        params,
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/announcements", status_code=201)
def create_announcement(
    data: AnnouncementCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("professor", "admin", "superadmin")),
):
    """Publish a course announcement."""

    if user["role"] == "professor":
        check_course_access(db, data.course_id, user)

    result = db.execute(
        text("""
            INSERT INTO announcements (
                course_id, title, content
            )
            VALUES (
                :course_id, :title, :content
            )
            RETURNING *
        """),
        data.model_dump(),
    ).mappings().first()

    db.commit()
    return dict(result)


# ==========================
# Course Materials
# ==========================

@router.get("/materials")
def get_materials(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve course materials."""

    query = "SELECT * FROM course_materials"
    params = {}

    if user["role"] == "student":
        query += """
            WHERE course_id IN (
                SELECT course_id FROM course_enrollments
                WHERE student_code = :user_code
            )
        """
        params["user_code"] = user["user_code"]

    elif user["role"] == "professor":
        query += """
            WHERE course_id IN (
                SELECT course_id FROM courses
                WHERE professor_code = :user_code
            )
        """
        params["user_code"] = user["user_code"]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY uploaded_at DESC"),
        params,
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/materials", status_code=201)
def create_material(
    data: MaterialCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("professor", "admin", "superadmin")),
):
    """Upload a course material reference."""

    if user["role"] == "professor":
        check_course_access(db, data.course_id, user)

    result = db.execute(
        text("""
            INSERT INTO course_materials (
                course_id, title, description, file_url
            )
            VALUES (
                :course_id, :title, :description, :file_url
            )
            RETURNING *
        """),
        data.model_dump(),
    ).mappings().first()

    db.commit()
    return dict(result)
