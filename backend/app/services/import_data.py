
from pathlib import Path

import pandas as pd
from sqlalchemy import text

from app.database.connection import engine


# Project paths
BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BACKEND_DIR.parent
DATA_DIR = PROJECT_DIR / "data" / "synthetic"

# Separate Excel workbooks and their corresponding database tables
WORKBOOKS = {
    "Students_data.xlsx": ("student", "students"),
    "Professors_data.xlsx": ("professor", "professors"),
    "Employee_data.xlsx": ("employee", "employees"),
    "Admins&SuperAdmin.xlsx": (None, "admins"),
}

# Required columns
REQUIRED_COLUMNS = {
    "user_code",
    "full_name",
    "institutional_email",
    "role",
}


def read_and_validate_workbook(filename: str, expected_role: str | None):
    """Read and validate records from an Excel workbook."""

    file_path = DATA_DIR / filename

    if not file_path.is_file():
        raise FileNotFoundError(f"Workbook not found: {file_path}")

    df = pd.read_excel(file_path, dtype={"user_code": "string"})

    df.columns = df.columns.astype(str).str.strip().str.lower()

    missing_columns = REQUIRED_COLUMNS - set(df.columns)

    if missing_columns:
        raise ValueError(
            f"{filename}: Missing columns: {sorted(missing_columns)}"
        )

    if df.empty:
        raise ValueError(f"{filename}: No records found.")

    # Normalize text fields.
    for column in REQUIRED_COLUMNS:
        df[column] = df[column].astype("string").str.strip()

    # Reject missing or empty values.
    if df[list(REQUIRED_COLUMNS)].isna().any().any():
        raise ValueError(f"{filename}: Missing values detected.")

    if (df[list(REQUIRED_COLUMNS)] == "").any().any():
        raise ValueError(f"{filename}: Empty values detected.")

    # Normalize roles.
    df["role"] = df["role"].str.lower()

    if expected_role is not None:
        if not (df["role"] == expected_role).all():
            raise ValueError(
                f"{filename}: All records must have role '{expected_role}'."
            )
    else:
        allowed_roles = {"admin", "superadmin"}

        if not df["role"].isin(allowed_roles).all():
            raise ValueError(
                f"{filename}: Only admin and superadmin roles are allowed."
            )

    # Check duplicate IDs within the workbook.
    if df["user_code"].duplicated().any():
        raise ValueError(f"{filename}: Duplicate user codes found.")

    if df["institutional_email"].duplicated().any():
        raise ValueError(f"{filename}: Duplicate emails found.")

    return df


def import_users():
    """Import all role workbooks into PostgreSQL."""

    all_records = []
    all_user_codes = set()
    all_emails = set()

    # Read and validate every workbook before inserting.
    for filename, (expected_role, target_table) in WORKBOOKS.items():

        df = read_and_validate_workbook(filename, expected_role)

        for record in df.to_dict(orient="records"):

            user_code = record["user_code"]
            email = record["institutional_email"]

            if user_code in all_user_codes:
                raise ValueError(
                    f"Duplicate user code across workbooks: {user_code}"
                )

            if email in all_emails:
                raise ValueError(
                    f"Duplicate email across workbooks: {email}"
                )

            all_user_codes.add(user_code)
            all_emails.add(email)

            all_records.append((record, target_table))

        print(f"Validated: {filename} ({len(df)} records)")

    # Insert all records inside one database transaction.
    # Any failure rolls back the entire import.
    with engine.begin() as connection:

        for record, target_table in all_records:

            connection.execute(
                text("""
                    INSERT INTO users (
                        user_code,
                        full_name,
                        institutional_email,
                        role
                    )
                    VALUES (
                        :user_code,
                        :full_name,
                        :institutional_email,
                        :role
                    )
                """),
                record,
            )

            connection.execute(
                text(f"""
                    INSERT INTO {target_table} (user_code)
                    VALUES (:user_code)
                """),
                {"user_code": record["user_code"]},
            )

    print("\nImport completed successfully!")
    print(f"Total users imported: {len(all_records)}")


if __name__ == "__main__":
    import_users()
