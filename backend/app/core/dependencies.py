import jwt

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.security import SECRET_KEY, ALGORITHM

security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
):
    """Verify a normal access JWT and retrieve the authenticated user."""

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication token required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )

        user_code = payload.get("sub")
        purpose = payload.get("purpose")

        if not user_code or purpose != "access":
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token.",
                headers={"WWW-Authenticate": "Bearer"},
            )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.execute(
        text("""
            SELECT user_code, full_name, institutional_email, role
            FROM users
            WHERE user_code = :user_code
        """),
        {"user_code": user_code},
    ).mappings().first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User account not found.",
        )

    return user


def require_roles(*allowed_roles):
    """Restrict endpoint access to specified user roles."""

    def role_checker(
        current_user=Depends(get_current_user),
    ):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to access this resource.",
            )

        return current_user

    return role_checker