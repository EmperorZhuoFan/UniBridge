
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.schemas.users import StudentAccountCreate, UserCreate
from app.core.security import hash_password
from app.database.connection import get_db
from app.core.dependencies import require_roles
from app.schemas.users import UserUpdate

router = APIRouter(prefix="/users", tags=["User Management"])


@router.get("/")
def get_users(
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Retrieve all registered users."""
    users = db.execute(
        text("""
            SELECT u.user_code, u.full_name, u.institutional_email, u.role,
                   (u.password_hash IS NOT NULL AND u.password_hash <> '') AS setup_complete,
                   s.program, s.phone
            FROM users u
            LEFT JOIN students s ON s.user_code = u.user_code
            ORDER BY u.full_name
        """)
    ).mappings().all()

    return [dict(item) for item in users]


@router.get("/{user_code}")
def get_user(
    user_code: str,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Retrieve a user by their university code."""
    result = db.execute(
        text("""
            SELECT user_code, full_name, institutional_email, role
            FROM users
            WHERE user_code = :user_code
        """),
        {"user_code": user_code},
    ).mappings().first()

    if not result:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="User not found.")

    return dict(result)


@router.post("/students", status_code=201)
def create_student_account(
    data: StudentAccountCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("superadmin")),
):
    """Create a pending student account and one-time setup code."""
    if user["role"] != "superadmin":
        raise HTTPException(status_code=403, detail="Only superadmins can create student accounts.")

    activation_code = "".join(
        secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(12)
    )
    expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=7)

    existing = db.execute(
        text("""
            SELECT user_code
            FROM users
            WHERE user_code = :user_code
               OR LOWER(institutional_email) = LOWER(:email)
        """),
        {
            "user_code": data.user_code.strip(),
            "email": str(data.institutional_email),
        },
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="User code or email already exists.")

    try:
        db.execute(
            text("""
                INSERT INTO users (
                    user_code, full_name, institutional_email, role, password_hash
                )
                VALUES (:user_code, :full_name, :email, 'student', NULL)
            """),
            {
                "user_code": data.user_code.strip(),
                "full_name": data.full_name.strip(),
                "email": str(data.institutional_email),
            },
        )
        db.execute(
            text("""
                INSERT INTO students (user_code, program, phone)
                VALUES (:user_code, :program, :phone)
            """),
            {
                "user_code": data.user_code.strip(),
                "program": data.program.strip(),
                "phone": data.phone.strip() if data.phone else None,
            },
        )
        db.execute(
            text("""
                INSERT INTO student_activation_codes (
                    user_code, activation_code_hash, expires_at
                )
                VALUES (:user_code, :activation_code_hash, :expires_at)
            """),
            {
                "user_code": data.user_code.strip(),
                "activation_code_hash": hash_password(activation_code),
                "expires_at": expires_at,
            },
        )
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="User code or email already exists.",
        ) from error
    except Exception:
        db.rollback()
        raise

    return {
        "message": "Student account created. Share the setup code with the student.",
        "user_code": data.user_code.strip(),
        "activation_code": activation_code,
        "expires_at": expires_at,
    }


@router.post("/", status_code=201)
def create_user(
    data: UserCreate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
    ):
    """Create a new user account with a securely hashed password."""

    if data.role in ("admin", "superadmin") and user["role"] != "superadmin":
        raise HTTPException(
            status_code=403,
            detail="Only superadmins can create admin accounts.",
        )

    existing = db.execute(
        text("""
            SELECT user_code
            FROM users
            WHERE user_code = :user_code
               OR LOWER(institutional_email) = LOWER(:email)
        """),
        {
            "user_code": data.user_code,
            "email": str(data.institutional_email),
        },
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="User code or email already exists.",
        )

    try:
        db.execute(
            text("""
                INSERT INTO users (
                    user_code, full_name,
                    institutional_email, role, password_hash
                )
                VALUES (
                    :user_code, :full_name,
                    :email, :role, :password_hash
                )
            """),
            {
                "user_code": data.user_code,
                "full_name": data.full_name,
                "email": str(data.institutional_email),
                "role": data.role,
                "password_hash": hash_password(data.password),
            },
        )
        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "User created successfully.",
        "user_code": data.user_code,
        "role": data.role,
    }



@router.put("/{user_code}")
def update_user(
    user_code: str,
    data: UserUpdate,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Update an existing user's profile and role."""

    target = db.execute(
        text("SELECT role FROM users WHERE user_code = :user_code"),
        {"user_code": user_code},
    ).mappings().first()

    if not target:
        raise HTTPException(status_code=404, detail="User not found.")

    if target["role"] in ("admin", "superadmin") and user["role"] != "superadmin":
        raise HTTPException(
            status_code=403,
            detail="Only superadmins can modify admin accounts.",
        )

    if data.role in ("admin", "superadmin") and user["role"] != "superadmin":
        raise HTTPException(
            status_code=403,
            detail="Only superadmins can assign admin roles.",
        )

    duplicate = db.execute(
        text("""
            SELECT user_code FROM users
            WHERE LOWER(institutional_email) = LOWER(:email)
              AND user_code != :user_code
        """),
        {"email": str(data.institutional_email), "user_code": user_code},
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="Institutional email already exists.",
        )

    
    role_tables = {
        "student": "students",
        "professor": "professors",
        "employee": "employees",
        "admin": "admins",
    }

    try:
        # Remove the old role-specific record.
        old_table = role_tables.get(target["role"])
        if old_table:
            db.execute(
                text(f"DELETE FROM {old_table} WHERE user_code = :user_code"),
                {"user_code": user_code},
            )

        # Update the main user record.
        db.execute(
            text("""
                UPDATE users
                SET full_name = :full_name,
                    institutional_email = :email,
                    role = :role
                WHERE user_code = :user_code
            """),
            {
                "full_name": data.full_name,
                "email": str(data.institutional_email),
                "role": data.role,
                "user_code": user_code,
            },
        )

        # Create the new role-specific record.
        new_table = role_tables.get(data.role)
        if new_table:
            db.execute(
                text(f"""
                    INSERT INTO {new_table} (user_code)
                    VALUES (:user_code)
                """),
                {"user_code": user_code},
            )

        db.commit()

    except Exception:
        db.rollback()
        raise


    return {
        "message": "User updated successfully.",
        "user_code": user_code,
        "role": data.role,
    }


@router.delete("/{user_code}")
def delete_user(
    user_code: str,
    db: Session = Depends(get_db),
    user=Depends(require_roles("admin", "superadmin")),
):
    """Delete a user account."""

    target = db.execute(
        text("SELECT role FROM users WHERE user_code = :user_code"),
        {"user_code": user_code},
    ).mappings().first()

    if not target:
        raise HTTPException(status_code=404, detail="User not found.")

    if target["role"] in ("admin", "superadmin"):
        raise HTTPException(
            status_code=403,
            detail="Admin accounts cannot be deleted through this endpoint.",
        )

    db.execute(
        text("DELETE FROM users WHERE user_code = :user_code"),
        {"user_code": user_code},
    )
    db.commit()

    return {
        "message": "User deleted successfully.",
        "user_code": user_code,
    }
