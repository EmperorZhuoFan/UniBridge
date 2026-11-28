from getpass import getpass

from sqlalchemy import text

from app.database.connection import engine
from app.core.security import hash_password


def set_user_password():
    """Set or update a user's securely hashed password."""

    user_code = input("Enter user code: ").strip()

    password = getpass("Enter new password: ")
    confirm_password = getpass("Confirm password: ")

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    with engine.begin() as connection:
        user = connection.execute(
            text("""
                SELECT user_code
                FROM users
                WHERE user_code = :user_code
            """),
            {"user_code": user_code},
        ).first()

        if not user:
            print("User not found.")
            return

        connection.execute(
            text("""
                UPDATE users
                SET password_hash = :password_hash
                WHERE user_code = :user_code
            """),
            {
                "password_hash": hash_password(password),
                "user_code": user_code,
            },
        )

    print("Password set successfully!")


if __name__ == "__main__":
    set_user_password()