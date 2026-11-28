from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.profile_photos import normalize_profile_photo

from app.database.connection import get_db
from app.schemas.auth import LoginRequest, LoginResponse, ProfilePhotoUpdate
from app.core.security import verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=LoginResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate a user and issue a JWT access token."""

    query = text("""
        SELECT user_code, full_name, institutional_email,
               role, password_hash, profile_photo
        FROM users
        WHERE user_code = :user_code
        AND (
            LOWER(institutional_email) = LOWER(:identifier)
            OR LOWER(full_name) = LOWER(:identifier)
        )
    """)

    user = db.execute(
        query,
        {
            "user_code": data.user_code.strip(),
            "identifier": data.identifier.strip(),
        },
    ).mappings().first()

    if not user or not user["password_hash"]:
        raise HTTPException(
            status_code=401,
            detail={
                "code": "invalid_credentials",
                "message": "Invalid login credentials.",
            },
        )

    if not verify_password(data.password, user["password_hash"]):
        raise HTTPException(
            status_code=401,
            detail={
                "code": "invalid_credentials",
                "message": "Invalid login credentials.",
            },
        )

    access_token = create_access_token(
        user_code=user["user_code"],
        role=user["role"],
    )

    return {
        "message": "Login successful.",
        "access_token": access_token,
        "token_type": "bearer",
        "user_code": user["user_code"],
        "full_name": user["full_name"],
        "institutional_email": user["institutional_email"],
        "role": user["role"],
        "profile_photo": user["profile_photo"],
    }

@router.get("/me")
def get_my_profile(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return the authenticated user's profile."""

    profile_photo = db.execute(
        text("SELECT profile_photo FROM users WHERE user_code = :user_code"),
        {"user_code": current_user["user_code"]},
    ).scalar_one_or_none()

    return {
        "user_code": current_user["user_code"],
        "full_name": current_user["full_name"],
        "institutional_email": current_user["institutional_email"],
        "role": current_user["role"],
        "profile_photo": profile_photo,
    }


@router.put("/me/photo")
def update_my_profile_photo(
    data: ProfilePhotoUpdate,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Save a validated profile photo for the authenticated user."""

    try:
        image_data = normalize_profile_photo(data.image_data)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    db.execute(
        text("UPDATE users SET profile_photo = :photo WHERE user_code = :user_code"),
        {"photo": image_data, "user_code": current_user["user_code"]},
    )
    db.commit()

    return {
        "user_code": current_user["user_code"],
        "full_name": current_user["full_name"],
        "institutional_email": current_user["institutional_email"],
        "role": current_user["role"],
        "profile_photo": image_data,
    }


@router.delete("/me/photo")
def remove_my_profile_photo(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove the authenticated user's profile photo."""

    db.execute(
        text("UPDATE users SET profile_photo = NULL WHERE user_code = :user_code"),
        {"user_code": current_user["user_code"]},
    )
    db.commit()

    return {
        "user_code": current_user["user_code"],
        "full_name": current_user["full_name"],
        "institutional_email": current_user["institutional_email"],
        "role": current_user["role"],
        "profile_photo": None,
    }