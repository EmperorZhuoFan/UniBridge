
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user, require_roles
from app.schemas.courses import CourseCreate, CourseUpdate

router = APIRouter(
    prefix="/courses",
    tags=["Course Management"],
)


@router.get("/")
def get_courses(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve courses visible to the authenticated user."""

    query = """
        SELECT
            c.course_id,
            c.course_code,
            c.course_name,
            c.credit_hours,
            c.department_id,
            d.department_name,
            c.professor_code
        FROM courses c
        JOIN departments d ON c.department_id = d.department_id
    """
    params = {}

    if user["role"] == "student":
        params["user_code"] = user["user_code"]
        query += """
            JOIN course_enrollments e ON e.course_id = c.course_id
            WHERE e.student_code = :user_code
        """
    elif user["role"] == "professor":
        params["user_code"] = user["user_code"]
        query += " WHERE c.professor_code = :user_code"
    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    courses = db.execute(
        text(query + " ORDER BY c.course_name"),
        params,
    ).mappings().all()

    return [dict(course) for course in courses]


@router.get("/{course_id}")
def get_course(
    course_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve a course by its ID."""

    course = db.execute(
        text("""
            SELECT
                c.course_id,
                c.course_code,
                c.course_name,
                c.credit_hours,
                c.department_id,
                d.department_name,
                c.professor_code
            FROM courses c
            JOIN departments d
                ON c.department_id = d.department_id
            WHERE c.course_id = :course_id
        """),
        {"course_id": course_id},
    ).mappings().first()

    if not course:
        raise HTTPException(404, "Course not found.")

    if (
        user["role"] == "professor"
        and course["professor_code"] != user["user_code"]
    ):
        raise HTTPException(404, "Course not found.")

    if user["role"] == "student":
        enrollment = db.execute(
            text("""
                SELECT enrollment_id
                FROM course_enrollments
                WHERE course_id = :course_id
                  AND student_code = :user_code
            """),
            {"course_id": course_id, "user_code": user["user_code"]},
        ).first()
        if not enrollment:
            raise HTTPException(404, "Course not found.")
    elif user["role"] not in ("professor", "admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    return dict(course)


@router.post("/", status_code=201)
def create_course(
    data: CourseCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Create a single course."""

    try:
        result = db.execute(
            text("""
                INSERT INTO courses (
                    course_code,
                    course_name,
                    credit_hours,
                    department_id,
                    professor_code
                )
                VALUES (
                    :course_code,
                    :course_name,
                    :credit_hours,
                    :department_id,
                    :professor_code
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
            409,
            "Course code already exists or department/professor is invalid.",
        )


@router.post("/bulk", status_code=201)
def create_courses_bulk(
    data: list[CourseCreate],
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Create multiple courses in one transaction."""

    if not data:
        raise HTTPException(400, "The course list cannot be empty.")

    if len(data) > 500:
        raise HTTPException(400, "Maximum 500 courses per request.")

    try:
        db.execute(
            text("""
                INSERT INTO courses (
                    course_code,
                    course_name,
                    credit_hours,
                    department_id,
                    professor_code
                )
                VALUES (
                    :course_code,
                    :course_name,
                    :credit_hours,
                    :department_id,
                    :professor_code
                )
            """),
            [course.model_dump() for course in data],
        )

        db.commit()

        return {
            "message": "Courses created successfully.",
            "created_count": len(data),
            "course_codes": [
                course.course_code for course in data
            ],
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409,
            "Import failed. A course code may already exist, "
            "or a department/professor assignment may be invalid. "
            "No courses were imported.",
        )


@router.put("/{course_id}")
def update_course(
    course_id: int,
    data: CourseUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Update an existing course."""

    try:
        result = db.execute(
            text("""
                UPDATE courses
                SET course_name = :course_name,
                    credit_hours = :credit_hours,
                    department_id = :department_id,
                    professor_code = :professor_code
                WHERE course_id = :course_id
                RETURNING *
            """),
            {
                **data.model_dump(),
                "course_id": course_id,
            },
        ).mappings().first()

        if not result:
            raise HTTPException(404, "Course not found.")

        db.commit()
        return dict(result)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            400,
            "Invalid department or professor assignment.",
        )


@router.delete("/{course_id}")
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Delete a course."""

    result = db.execute(
        text("""
            DELETE FROM courses
            WHERE course_id = :course_id
            RETURNING course_id
        """),
        {"course_id": course_id},
    ).first()

    if not result:
        raise HTTPException(404, "Course not found.")

    db.commit()

    return {
        "message": "Course deleted successfully.",
        "course_id": course_id,
    }
