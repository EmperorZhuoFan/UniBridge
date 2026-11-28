import jwt

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.security import (
    SECRET_KEY,
    ALGORITHM,
    hash_password,
    verify_password,
    create_access_token,
    create_student_setup_token,
)
from app.database.connection import get_db
from app.schemas.onboarding import (
    StudentLookupRequest,
    StudentLookupResponse,
    StudentSetupRequest,
    StudentSetupResponse,
)

router = APIRouter(prefix="/onboarding", tags=["Student Onboarding"])
security = HTTPBearer(auto_error=False)


def _error(status_code: int, code: str, message: str) -> HTTPException:
    return HTTPException(
        status_code=status_code,
        detail={"code": code, "message": message},
    )


def _utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value


def _clean_tags(values: list[str], field: str) -> list[str]:
    cleaned = []
    for value in values:
        item = value.strip()
        if not item or len(item) > 80:
            raise _error(422, "invalid_profile", f"Each {field} entry must contain 1–80 characters.")
        if item not in cleaned:
            cleaned.append(item)
    return cleaned


@router.post("/student/lookup", response_model=StudentLookupResponse)
def lookup_student(
    data: StudentLookupRequest,
    db: Session = Depends(get_db),
):
    """Verify a student's activation code and issue a setup token without consuming the code."""
    try:
        user = db.execute(
            text("""
                SELECT user_code, full_name, institutional_email, role, password_hash
                FROM users
                WHERE user_code = :user_code
                  AND LOWER(institutional_email) = LOWER(:email)
                FOR UPDATE
            """),
            {
                "user_code": data.user_code.strip(),
                "email": str(data.institutional_email),
            },
        ).mappings().first()

        if not user:
            raise _error(404, "not_found", "No matching student record was found.")
        if user["role"] != "student":
            raise _error(403, "not_a_student", "Account setup is only available to students.")
        if user["password_hash"]:
            raise _error(409, "already_onboarded", "This student account is already set up.")

        student = db.execute(
            text("SELECT user_code FROM students WHERE user_code = :user_code"),
            {"user_code": user["user_code"]},
        ).first()
        if not student:
            raise _error(404, "not_found", "No matching student record was found.")

        activation = db.execute(
            text("""
                SELECT activation_id, activation_code_hash, expires_at, used_at
                FROM student_activation_codes
                WHERE user_code = :user_code
                ORDER BY created_at DESC
                LIMIT 1
                FOR UPDATE
            """),
            {"user_code": user["user_code"]},
        ).mappings().first()

        if not activation or activation["used_at"] is not None:
            raise _error(401, "invalid_activation", "The activation code is invalid or has already been used.")
        if _utc(activation["expires_at"]) <= datetime.now(timezone.utc):
            raise _error(410, "activation_expired", "The activation code has expired.")
        if not verify_password(data.activation_code, activation["activation_code_hash"]):
            raise _error(401, "invalid_activation", "The activation code is invalid or has already been used.")

        return {
            "setup_token": create_student_setup_token(
                user["user_code"],
                activation["activation_id"],
            ),
            "user_code": user["user_code"],
            "full_name": user["full_name"],
            "institutional_email": user["institutional_email"],
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise


@router.put("/student/profile", response_model=StudentSetupResponse)
def complete_student_setup(
    data: StudentSetupRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
):
    """Save a student's profile, consume the activation code and activate their account."""
    if credentials is None:
        raise _error(401, "setup_expired", "A valid setup token is required.")

    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )
        user_code = payload.get("sub")
        activation_id = payload.get("activation_id")
        if (
            not user_code
            or activation_id is None
            or payload.get("purpose") != "student_setup"
        ):
            raise _error(401, "setup_expired", "The setup token is invalid or expired.")
    except jwt.InvalidTokenError:
        raise _error(401, "setup_expired", "The setup token is invalid or expired.")

    program = data.program.strip()
    specialization = data.specialization.strip()
    academic_year = data.academic_year.strip()
    if not program or not specialization or not academic_year:
        raise _error(422, "invalid_profile", "Program, specialization, and academic year are required.")

    projects = []
    for project in data.projects:
        title = project.title.strip()
        description = project.description.strip()
        if not title:
            raise _error(422, "invalid_profile", "Each project must have a title.")
        projects.append((title, description))

    achievements = []
    for achievement in data.achievements:
        title = achievement.title.strip()
        if not title:
            raise _error(422, "invalid_profile", "Each achievement must have a title.")
        achievements.append(title)

    skills = _clean_tags(data.skills, "skill")
    interests = _clean_tags(data.interests, "interest")

    try:
        user = db.execute(
            text("""
                SELECT user_code, full_name, institutional_email, role, password_hash
                FROM users
                WHERE user_code = :user_code
                FOR UPDATE
            """),
            {"user_code": user_code},
        ).mappings().first()

        if not user or user["role"] != "student":
            raise _error(401, "setup_expired", "The setup token is no longer valid.")
        if user["password_hash"]:
            raise _error(409, "already_onboarded", "This student account is already set up.")

        activation = db.execute(
            text("""
                SELECT activation_id, expires_at, used_at
                FROM student_activation_codes
                WHERE activation_id = :activation_id
                  AND user_code = :user_code
                FOR UPDATE
            """),
            {"activation_id": activation_id, "user_code": user_code},
        ).mappings().first()
        if not activation or activation["used_at"] is not None:
            raise _error(401, "invalid_activation", "The activation code is invalid or has already been used.")
        if _utc(activation["expires_at"]) <= datetime.now(timezone.utc):
            raise _error(410, "activation_expired", "The activation code has expired.")

        db.execute(
            text("""
                UPDATE users
                SET password_hash = :password_hash
                WHERE user_code = :user_code
            """),
            {"password_hash": hash_password(data.password), "user_code": user_code},
        )

        updated_student = db.execute(
            text("""
                UPDATE students
                SET program = :program,
                    specialization = :specialization,
                    academic_year = :academic_year
                WHERE user_code = :user_code
            """),
            {
                "program": program,
                "specialization": specialization,
                "academic_year": academic_year,
                "user_code": user_code,
            },
        )
        if updated_student.rowcount != 1:
            raise _error(404, "not_found", "No matching student record was found.")

        for skill in skills:
            db.execute(
                text("""
                    INSERT INTO student_skills (student_code, skill_name)
                    VALUES (:user_code, :skill)
                    ON CONFLICT DO NOTHING
                """),
                {"user_code": user_code, "skill": skill},
            )

        for interest in interests:
            db.execute(
                text("""
                    INSERT INTO student_interests (student_code, interest_name)
                    VALUES (:user_code, :interest)
                    ON CONFLICT DO NOTHING
                """),
                {"user_code": user_code, "interest": interest},
            )

        for title, description in projects:
            db.execute(
                text("""
                    INSERT INTO personal_projects (user_code, title, description)
                    VALUES (:user_code, :title, :description)
                """),
                {"user_code": user_code, "title": title, "description": description},
            )

        for title in achievements:
            db.execute(
                text("""
                    INSERT INTO student_achievements (student_code, title)
                    VALUES (:user_code, :title)
                """),
                {"user_code": user_code, "title": title},
            )

        consumed = db.execute(
            text("""
                UPDATE student_activation_codes
                SET used_at = CURRENT_TIMESTAMP
                WHERE activation_id = :activation_id
                  AND used_at IS NULL
            """),
            {"activation_id": activation_id},
        )
        if consumed.rowcount != 1:
            raise _error(401, "invalid_activation", "The activation code is invalid or has already been used.")

        access_token = create_access_token(user_code, user["role"])
        db.commit()

        return {
            "message": "Student account activated successfully.",
            "access_token": access_token,
            "token_type": "bearer",
            "user_code": user["user_code"],
            "full_name": user["full_name"],
            "institutional_email": user["institutional_email"],
            "role": user["role"],
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise
