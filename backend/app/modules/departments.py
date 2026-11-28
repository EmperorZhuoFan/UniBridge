
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import require_roles
from app.schemas.departments import DepartmentCreate, DepartmentUpdate

router = APIRouter(
    prefix="/departments",
    tags=["Department Management"],
)


@router.get("/")
def get_departments(
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Retrieve all departments."""

    departments = db.execute(
        text("""
            SELECT department_id, department_name
            FROM departments
            ORDER BY department_name
        """)
    ).mappings().all()

    return [dict(item) for item in departments]


@router.get("/{department_id}")
def get_department(
    department_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Retrieve a department by ID."""

    department = db.execute(
        text("""
            SELECT department_id, department_name
            FROM departments
            WHERE department_id = :department_id
        """),
        {"department_id": department_id},
    ).mappings().first()

    if not department:
        raise HTTPException(404, "Department not found.")

    return dict(department)


@router.post("/", status_code=201)
def create_department(
    data: DepartmentCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Create a new department."""

    try:
        result = db.execute(
            text("""
                INSERT INTO departments (department_name)
                VALUES (:department_name)
                RETURNING department_id, department_name
            """),
            {"department_name": data.department_name.strip()},
        ).mappings().first()

        db.commit()
        return dict(result)

    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Department already exists.")


@router.put("/{department_id}")
def update_department(
    department_id: int,
    data: DepartmentUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Update a department."""

    try:
        result = db.execute(
            text("""
                UPDATE departments
                SET department_name = :department_name
                WHERE department_id = :department_id
                RETURNING department_id, department_name
            """),
            {
                "department_id": department_id,
                "department_name": data.department_name.strip(),
            },
        ).mappings().first()

        if not result:
            db.rollback()
            raise HTTPException(404, "Department not found.")

        db.commit()
        return dict(result)

    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Department name already exists.")


@router.delete("/{department_id}")
def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Delete a department."""

    result = db.execute(
        text("""
            DELETE FROM departments
            WHERE department_id = :department_id
            RETURNING department_id
        """),
        {"department_id": department_id},
    ).first()

    if not result:
        raise HTTPException(404, "Department not found.")

    db.commit()

    return {
        "message": "Department deleted successfully.",
        "department_id": department_id,
    }
