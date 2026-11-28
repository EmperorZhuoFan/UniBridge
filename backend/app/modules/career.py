
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user, require_roles
from app.schemas.career import (
    OpportunityCreate,
    OpportunityApplicationCreate,
    OpportunityApplicationUpdate,
)
from app.services.career_recommendation import (
    build_features,
    matched_skills,
    predict_match,
)

router = APIRouter(
    prefix="/career",
    tags=["Career & Development"],
)


# ==========================
# Opportunities
# ==========================

@router.get("/recommendations")
def get_recommendations(
    db: Session = Depends(get_db),
    user=Depends(require_roles("student")),
):
    """Rank open opportunities for the signed-in student's current profile."""
    student_code = user["user_code"]
    skills = [
        row["skill_name"]
        for row in db.execute(
            text("""
                SELECT skill_name FROM student_skills
                WHERE student_code = :student_code
            """),
            {"student_code": student_code},
        ).mappings().all()
    ]
    interests = [
        row["interest_name"]
        for row in db.execute(
            text("""
                SELECT interest_name FROM student_interests
                WHERE student_code = :student_code
            """),
            {"student_code": student_code},
        ).mappings().all()
    ]
    opportunities = db.execute(
        text("""
            SELECT opportunity_id, title, type, provider, description,
                   deadline, required_skills, eligibility
            FROM opportunities
            WHERE deadline >= CURRENT_DATE
        """)
    ).mappings().all()

    recommendations = []
    for opportunity in opportunities:
        features = build_features(
            skills,
            interests,
            opportunity["required_skills"],
            opportunity["title"],
            opportunity["description"],
            opportunity["eligibility"] or "",
        )
        confidence, method = predict_match(features)
        if confidence < 0.5:
            continue
        recommendations.append({
            "opportunity_id": opportunity["opportunity_id"],
            "title": opportunity["title"],
            "type": opportunity["type"],
            "provider": opportunity["provider"],
            "deadline": opportunity["deadline"],
            "match_score": round(confidence * 100),
            "matched_skills": matched_skills(skills, opportunity["required_skills"]),
            "prediction": "match",
            "method": method,
        })

    return sorted(recommendations, key=lambda item: (-item["match_score"], item["deadline"]))


@router.get("/opportunities")
def get_opportunities(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve available opportunities."""

    results = db.execute(
        text("""
            SELECT * FROM opportunities
            ORDER BY deadline
        """)
    ).mappings().all()

    return [dict(row) for row in results]


@router.get("/opportunities/{opportunity_id}")
def get_opportunity(
    opportunity_id: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve an opportunity by ID."""

    result = db.execute(
        text("""
            SELECT * FROM opportunities
            WHERE opportunity_id = :opportunity_id
        """),
        {"opportunity_id": opportunity_id},
    ).mappings().first()

    if not result:
        raise HTTPException(404, "Opportunity not found.")

    return dict(result)


@router.post("/opportunities", status_code=201)
def create_opportunity(
    data: OpportunityCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Create a new opportunity."""

    try:
        result = db.execute(
            text("""
                INSERT INTO opportunities (
                    opportunity_id,
                    title,
                    type,
                    description,
                    provider,
                    deadline,
                    required_skills,
                    eligibility
                )
                VALUES (
                    :opportunity_id,
                    :title,
                    :type,
                    :description,
                    :provider,
                    :deadline,
                    :required_skills,
                    :eligibility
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
            409, "Opportunity ID already exists or data is invalid."
        )


@router.put("/opportunities/{opportunity_id}")
def update_opportunity(
    opportunity_id: str,
    data: OpportunityCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Update an existing opportunity."""

    if data.opportunity_id != opportunity_id:
        raise HTTPException(
            400, "Opportunity ID cannot be changed."
        )

    result = db.execute(
        text("""
            UPDATE opportunities
            SET title = :title,
                type = :type,
                description = :description,
                provider = :provider,
                deadline = :deadline,
                required_skills = :required_skills,
                eligibility = :eligibility
            WHERE opportunity_id = :opportunity_id
            RETURNING *
        """),
        data.model_dump(),
    ).mappings().first()

    if not result:
        raise HTTPException(404, "Opportunity not found.")

    db.commit()
    return dict(result)


@router.delete("/opportunities/{opportunity_id}")
def delete_opportunity(
    opportunity_id: str,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Delete an opportunity."""

    result = db.execute(
        text("""
            DELETE FROM opportunities
            WHERE opportunity_id = :opportunity_id
            RETURNING opportunity_id
        """),
        {"opportunity_id": opportunity_id},
    ).first()

    if not result:
        raise HTTPException(404, "Opportunity not found.")

    db.commit()

    return {"message": "Opportunity deleted successfully."}


# ==========================
# Applications
# ==========================

@router.get("/applications")
def get_applications(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve applications according to user role."""

    query = """
        SELECT
            a.*,
            o.title AS opportunity_title,
            u.full_name AS student_name
        FROM opportunity_applications a
        JOIN opportunities o
            ON a.opportunity_id = o.opportunity_id
        JOIN users u
            ON a.student_code = u.user_code
    """
    params = {}

    if user["role"] == "student":
        query += " WHERE a.student_code = :user_code"
        params["user_code"] = user["user_code"]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY a.applied_at DESC"),
        params,
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/applications", status_code=201)
def apply_for_opportunity(
    data: OpportunityApplicationCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("student")),
):
    """Apply for an opportunity."""

    opportunity = db.execute(
        text("""
            SELECT opportunity_id
            FROM opportunities
            WHERE opportunity_id = :opportunity_id
              AND deadline >= CURRENT_DATE
        """),
        {"opportunity_id": data.opportunity_id},
    ).first()

    if not opportunity:
        raise HTTPException(
            404, "Opportunity not found or application deadline passed."
        )

    try:
        result = db.execute(
            text("""
                INSERT INTO opportunity_applications (
                    opportunity_id, student_code
                )
                VALUES (
                    :opportunity_id, :student_code
                )
                RETURNING *
            """),
            {
                "opportunity_id": data.opportunity_id,
                "student_code": user["user_code"],
            },
        ).mappings().first()

        db.commit()
        return dict(result)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "You have already applied for this opportunity."
        )


@router.put("/applications/{application_id}")
def update_application(
    application_id: int,
    data: OpportunityApplicationUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Update an application decision."""

    result = db.execute(
        text("""
            UPDATE opportunity_applications
            SET status = :status
            WHERE application_id = :application_id
            RETURNING *
        """),
        {
            "status": data.status,
            "application_id": application_id,
        },
    ).mappings().first()

    if not result:
        raise HTTPException(404, "Application not found.")

    db.commit()
    return dict(result)
