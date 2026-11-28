
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user, require_roles
from app.schemas.enrollments import EnrollmentCreate

router = APIRouter(
    prefix="/enrollments",
    tags=["Course Enrollment"],
)


@router.get("/")
def get_enrollments(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve enrollments according to the user's role."""

    query = """
        SELECT
            e.enrollment_id,
            e.student_code,
            u.full_name AS student_name,
            e.course_id,
            c.course_code,
            c.course_name,
            e.enrollment_date
        FROM course_enrollments e
        JOIN students s ON e.student_code = s.user_code
        JOIN users u ON s.user_code = u.user_code
        JOIN courses c ON e.course_id = c.course_id
    """

    if user["role"] == "student":
        query += " WHERE e.student_code = :user_code"

    elif user["role"] == "professor":
        query += " WHERE c.professor_code = :user_code"

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY e.enrollment_id"),
        {"user_code": user["user_code"]},
    ).mappings().all()

    return [dict(result) for result in results]


@router.post("/", status_code=201)
def create_enrollment(
    data: EnrollmentCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Enroll a student in a course."""

    try:
        result = db.execute(
            text("""
                INSERT INTO course_enrollments (
                    student_code,
                    course_id
                )
                VALUES (
                    :student_code,
                    :course_id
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
            "Student or course does not exist, "
            "or the student is already enrolled.",
        )


@router.delete("/{enrollment_id}")
def delete_enrollment(
    enrollment_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Remove a student from a course."""

    result = db.execute(
        text("""
            DELETE FROM course_enrollments
            WHERE enrollment_id = :enrollment_id
            RETURNING enrollment_id
        """),
        {"enrollment_id": enrollment_id},
    ).first()

    if not result:
        raise HTTPException(404, "Enrollment not found.")

    db.commit()

    return {
        "message": "Enrollment deleted successfully.",
        "enrollment_id": enrollment_id,
    }
