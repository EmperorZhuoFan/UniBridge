
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user, require_roles
from app.schemas.services import (
    ServiceRequestCreate,
    ServiceRequestUpdate,
)

router = APIRouter(
    prefix="/services",
    tags=["University Services"],
)


@router.get("/requests")
def get_requests(
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve service requests according to user role."""

    query = """
        SELECT
            r.*,
            u.full_name AS student_name,
            e.full_name AS employee_name
        FROM service_requests r
        JOIN users u ON r.student_code = u.user_code
        LEFT JOIN users e ON r.assigned_employee = e.user_code
    """
    params = {}

    if user["role"] == "student":
        query += " WHERE r.student_code = :user_code"
        params["user_code"] = user["user_code"]

    elif user["role"] == "employee":
        query += """
            WHERE r.assigned_employee = :user_code
               OR r.assigned_employee IS NULL
        """
        params["user_code"] = user["user_code"]

    elif user["role"] not in ("admin", "superadmin"):
        raise HTTPException(403, "Access denied.")

    results = db.execute(
        text(query + " ORDER BY r.created_at DESC"),
        params,
    ).mappings().all()

    return [dict(row) for row in results]


@router.post("/requests", status_code=201)
def create_request(
    data: ServiceRequestCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("student")),
):
    """Submit a new university service request."""

    result = db.execute(
        text("""
            INSERT INTO service_requests (
                student_code,
                title,
                description,
                category
            )
            VALUES (
                :student_code,
                :title,
                :description,
                :category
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


@router.get("/requests/{request_id}")
def get_request(
    request_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    """Retrieve a specific service request."""

    result = db.execute(
        text("""
            SELECT * FROM service_requests
            WHERE request_id = :request_id
        """),
        {"request_id": request_id},
    ).mappings().first()

    if not result:
        raise HTTPException(404, "Service request not found.")

    if user["role"] == "student" and result["student_code"] != user["user_code"]:
        raise HTTPException(403, "Access denied.")

    if user["role"] == "employee" and result["assigned_employee"] not in (
        None, user["user_code"]
    ):
        raise HTTPException(403, "Access denied.")

    if user["role"] not in (
        "student", "employee", "admin", "superadmin"
    ):
        raise HTTPException(403, "Access denied.")

    return dict(result)


@router.put("/requests/{request_id}")
def update_request(
    request_id: int,
    data: ServiceRequestUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("employee", "admin", "superadmin")),
):
    """Update request status, priority, or employee assignment."""

    existing = db.execute(
        text("""
            SELECT * FROM service_requests
            WHERE request_id = :request_id
        """),
        {"request_id": request_id},
    ).mappings().first()

    if not existing:
        raise HTTPException(404, "Service request not found.")

    if (
        user["role"] == "employee"
        and existing["assigned_employee"] != user["user_code"]
    ):
        raise HTTPException(
            403, "You can only update requests assigned to you."
        )

    if data.assigned_employee:
        employee = db.execute(
            text("""
                SELECT user_code FROM employees
                WHERE user_code = :employee_code
            """),
            {"employee_code": data.assigned_employee},
        ).first()

        if not employee:
            raise HTTPException(404, "Employee not found.")

    result = db.execute(
        text("""
            UPDATE service_requests
            SET status = :status,
                assigned_employee = :assigned_employee,
                priority = :priority,
                resolution_note = :resolution_note,
                updated_at = CURRENT_TIMESTAMP
            WHERE request_id = :request_id
            RETURNING *
        """),
        {
            **data.model_dump(),
            "request_id": request_id,
        },
    ).mappings().first()

    db.commit()
    return dict(result)
