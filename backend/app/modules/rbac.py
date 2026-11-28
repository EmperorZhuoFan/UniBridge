from fastapi import APIRouter, Depends

from app.core.dependencies import require_roles

router = APIRouter(prefix="/rbac", tags=["Role-Based Access"])


@router.get("/student")
def student_area(
    user=Depends(require_roles("student")),
):
    return {"message": "Student access granted.", "role": user["role"]}


@router.get("/professor")
def professor_area(
    user=Depends(require_roles("professor")),
):
    return {"message": "Professor access granted.", "role": user["role"]}


@router.get("/employee")
def employee_area(
    user=Depends(require_roles("employee")),
):
    return {"message": "Employee access granted.", "role": user["role"]}


@router.get("/admin")
def admin_area(
    user=Depends(require_roles("admin")),
):
    return {"message": "Admin access granted.", "role": user["role"]}


@router.get("/superadmin")
def superadmin_area(
    user=Depends(require_roles("superadmin")),
):
    return {"message": "Super Admin access granted.", "role": user["role"]}