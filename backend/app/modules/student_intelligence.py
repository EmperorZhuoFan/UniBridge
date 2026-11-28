
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.schemas.student_intelligence import (
    StudentProfileUpdate,
    SkillCreate,
    SkillUpdate,
    AchievementCreate,
    AssessmentCreate,
    AchievementVerification,
)

router = APIRouter(
    prefix="/student-intelligence",
    tags=["SS System"],
)


def require_student(user):
    if user["role"] != "student":
        raise HTTPException(
            status_code=403,
            detail="Student access required."
        )


def require_verifier(user):
    if user["role"] not in ("admin", "superadmin", "professor"):
        raise HTTPException(
            status_code=403,
            detail="Verification permission required."
        )


def _clean_profile_tags(values, field):
    cleaned = []
    seen = set()
    for value in values:
        item = value.strip()
        if not item:
            raise HTTPException(
                status_code=422,
                detail=f"Each {field} entry must contain 1–80 characters.",
            )
        key = item.casefold()
        if key not in seen:
            cleaned.append(item)
            seen.add(key)
    return cleaned


def ensure_student_access(db, student_code, user):
    if (
        student_code == user["user_code"]
        or user["role"] in ("admin", "superadmin")
    ):
        return

    if user["role"] == "professor":
        enrollment = db.execute(
            text("""
                SELECT e.enrollment_id
                FROM course_enrollments e
                JOIN courses c ON c.course_id = e.course_id
                WHERE e.student_code = :student_code
                  AND c.professor_code = :professor_code
                LIMIT 1
            """),
            {
                "student_code": student_code,
                "professor_code": user["user_code"],
            },
        ).first()
        if enrollment:
            return

    raise HTTPException(status_code=403, detail="Access denied.")


# -------------------- PROFILE --------------------

@router.get("/profile")
def get_student_profile(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_student(user)
    student = db.execute(
        text("""
            SELECT phone, about FROM students
            WHERE user_code = :student_code
        """),
        {"student_code": user["user_code"]},
    ).mappings().first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found.")
    skills = db.execute(
        text("""
            SELECT skill_name FROM student_skills
            WHERE student_code = :student_code
            ORDER BY skill_name
        """),
        {"student_code": user["user_code"]},
    ).mappings().all()
    interests = db.execute(
        text("""
            SELECT interest_name FROM student_interests
            WHERE student_code = :student_code
            ORDER BY interest_name
        """),
        {"student_code": user["user_code"]},
    ).mappings().all()
    return {
        "phone": student["phone"] or "",
        "about": student["about"] or "",
        "skills": [row["skill_name"] for row in skills],
        "interests": [row["interest_name"] for row in interests],
    }


@router.put("/profile")
def update_student_profile(
    data: StudentProfileUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_student(user)
    skills = _clean_profile_tags(data.skills, "skill")
    interests = _clean_profile_tags(data.interests, "interest")
    student_code = user["user_code"]

    try:
        updated_student = db.execute(
            text("""
                UPDATE students
                SET phone = :phone, about = :about
                WHERE user_code = :student_code
            """),
            {
                "phone": data.phone.strip(),
                "about": data.about.strip(),
                "student_code": student_code,
            },
        )
        if updated_student.rowcount != 1:
            raise HTTPException(status_code=404, detail="Student profile not found.")
        existing_skills = db.execute(
            text("""
                SELECT skill_name FROM student_skills
                WHERE student_code = :student_code
            """),
            {"student_code": student_code},
        ).mappings().all()
        existing_interests = db.execute(
            text("""
                SELECT interest_name FROM student_interests
                WHERE student_code = :student_code
            """),
            {"student_code": student_code},
        ).mappings().all()
        skill_names_by_key = {
            row["skill_name"].casefold(): row["skill_name"] for row in existing_skills
        }
        interest_names_by_key = {
            row["interest_name"].casefold(): row["interest_name"]
            for row in existing_interests
        }
        skills = [skill_names_by_key.get(skill.casefold(), skill) for skill in skills]
        interests = [
            interest_names_by_key.get(interest.casefold(), interest)
            for interest in interests
        ]
        db.execute(
            text("""
                DELETE FROM student_skills
                WHERE student_code = :student_code
                  AND NOT (LOWER(skill_name) = ANY(:skill_names))
            """),
            {
                "student_code": student_code,
                "skill_names": [skill.casefold() for skill in skills],
            },
        )
        db.execute(
            text("""
                DELETE FROM student_interests
                WHERE student_code = :student_code
                  AND NOT (LOWER(interest_name) = ANY(:interest_names))
            """),
            {
                "student_code": student_code,
                "interest_names": [interest.casefold() for interest in interests],
            },
        )
        if skills:
            db.execute(
                text("""
                    INSERT INTO student_skills (student_code, skill_name)
                    VALUES (:student_code, :value)
                    ON CONFLICT (student_code, skill_name) DO NOTHING
                """),
                [{"student_code": student_code, "value": skill} for skill in skills],
            )
        if interests:
            db.execute(
                text("""
                    INSERT INTO student_interests (student_code, interest_name)
                    VALUES (:student_code, :value)
                    ON CONFLICT (student_code, interest_name) DO NOTHING
                """),
                [{"student_code": student_code, "value": interest} for interest in interests],
            )
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {
        "phone": data.phone.strip(),
        "about": data.about.strip(),
        "skills": skills,
        "interests": interests,
    }


# -------------------- SKILLS --------------------

@router.get("/skills")
def get_skills(
    student_code: str | None = None,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    target = student_code or user["user_code"]
    ensure_student_access(db, target, user)

    result = db.execute(
        text("""
            SELECT * FROM student_skills
            WHERE student_code = :student_code
            ORDER BY skill_name
        """),
        {"student_code": target},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/skills")
def create_skill(
    data: SkillCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_student(user)

    result = db.execute(
        text("""
            INSERT INTO student_skills
            (student_code, skill_name, proficiency)
            VALUES (:student_code, :skill_name, :proficiency)
            RETURNING *
        """),
        {
            "student_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.put("/skills/{skill_id}")
def update_skill(
    skill_id: int,
    data: SkillUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_student(user)

    result = db.execute(
        text("""
            UPDATE student_skills
            SET skill_name = :skill_name,
                proficiency = :proficiency
            WHERE skill_id = :skill_id
            AND student_code = :student_code
            RETURNING *
        """),
        {
            **data.model_dump(),
            "skill_id": skill_id,
            "student_code": user["user_code"],
        },
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Skill not found.")

    db.commit()
    return dict(result)


@router.delete("/skills/{skill_id}")
def delete_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_student(user)

    result = db.execute(
        text("""
            DELETE FROM student_skills
            WHERE skill_id = :skill_id
            AND student_code = :student_code
            RETURNING skill_id
        """),
        {
            "skill_id": skill_id,
            "student_code": user["user_code"],
        },
    ).mappings().first()

    if not result:
        raise HTTPException(status_code=404, detail="Skill not found.")

    db.commit()
    return {"message": "Skill deleted."}


# -------------------- ACHIEVEMENTS --------------------

@router.get("/achievements")
def get_achievements(
    student_code: str | None = None,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    target = student_code or user["user_code"]
    ensure_student_access(db, target, user)

    result = db.execute(
        text("""
            SELECT * FROM student_achievements
            WHERE student_code = :student_code
            ORDER BY created_at DESC
        """),
        {"student_code": target},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/achievements")
def create_achievement(
    data: AchievementCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_student(user)

    result = db.execute(
        text("""
            INSERT INTO student_achievements
            (student_code, title, description, achievement_type,
             issuing_organization, achievement_date)
            VALUES
            (:student_code, :title, :description, :achievement_type,
             :issuing_organization, :achievement_date)
            RETURNING *
        """),
        {
            "student_code": user["user_code"],
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)


@router.patch("/achievements/{achievement_id}/verification")
def verify_achievement(
    achievement_id: int,
    data: AchievementVerification,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_verifier(user)

    achievement = db.execute(
        text("""
            SELECT student_code
            FROM student_achievements
            WHERE achievement_id = :achievement_id
        """),
        {"achievement_id": achievement_id},
    ).first()
    if not achievement:
        raise HTTPException(
            status_code=404,
            detail="Achievement not found."
        )
    ensure_student_access(db, achievement.student_code, user)

    result = db.execute(
        text("""
            UPDATE student_achievements
            SET verified = :verified
            WHERE achievement_id = :achievement_id
            RETURNING *
        """),
        {
            "achievement_id": achievement_id,
            "verified": data.verified,
        },
    ).mappings().first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Achievement not found."
        )

    db.commit()
    return dict(result)


# -------------------- TECHNICAL ASSESSMENTS --------------------

@router.get("/assessments")
def get_assessments(
    student_code: str | None = None,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    target = student_code or user["user_code"]
    ensure_student_access(db, target, user)

    result = db.execute(
        text("""
            SELECT * FROM technical_assessments
            WHERE student_code = :student_code
            ORDER BY assessed_at DESC
        """),
        {"student_code": target},
    ).mappings().all()

    return [dict(row) for row in result]


@router.post("/assessments")
def create_assessment(
    student_code: str,
    data: AssessmentCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    require_verifier(user)

    student = db.execute(
        text("SELECT user_code FROM students WHERE user_code = :code"),
        {"code": student_code},
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")
    ensure_student_access(db, student_code, user)

    result = db.execute(
        text("""
            INSERT INTO technical_assessments
            (student_code, assessment_name, category, score, maximum_score)
            VALUES
            (:student_code, :assessment_name, :category, :score, :maximum_score)
            RETURNING *
        """),
        {
            "student_code": student_code,
            **data.model_dump(),
        },
    ).mappings().first()

    db.commit()
    return dict(result)
