import unittest
from unittest.mock import patch

from fastapi import HTTPException

from app.modules.users import create_student_account
from app.schemas.users import StudentAccountCreate


class FakeResult:
    def __init__(self, value=None):
        self.value = value

    def first(self):
        return self.value


class FakeDatabase:
    def __init__(self, existing=None):
        self.existing = existing
        self.statements = []
        self.commits = 0
        self.rollbacks = 0

    def execute(self, query, params=None):
        self.statements.append((str(query), params))
        return FakeResult(self.existing if len(self.statements) == 1 else None)

    def commit(self):
        self.commits += 1

    def rollback(self):
        self.rollbacks += 1


class StudentAccountCreationTests(unittest.TestCase):
    def setUp(self):
        self.data = StudentAccountCreate(
            user_code="20261234",
            full_name="Test Student",
            institutional_email="test.student@unibridge.edu",
            program="General Program · CS · Year 3",
        )

    def test_creates_student_and_stores_only_activation_code_hash(self):
        db = FakeDatabase()
        with (
            patch("app.modules.users.secrets.choice", return_value="A"),
            patch("app.modules.users.hash_password", return_value="stored-hash") as hash_code,
        ):
            result = create_student_account(self.data, db, {"role": "superadmin"})

        self.assertEqual(result["activation_code"], "A" * 12)
        self.assertEqual(db.commits, 1)
        self.assertEqual(db.rollbacks, 0)
        self.assertEqual(len(db.statements), 4)
        self.assertIn("INSERT INTO users", db.statements[1][0])
        self.assertIn("'student', NULL", db.statements[1][0])
        self.assertIn("INSERT INTO students", db.statements[2][0])
        self.assertIn("INSERT INTO student_activation_codes", db.statements[3][0])
        self.assertEqual(db.statements[3][1]["activation_code_hash"], "stored-hash")
        hash_code.assert_called_once_with("A" * 12)

    def test_rejects_non_superadmin_and_duplicate_accounts(self):
        with self.assertRaises(HTTPException) as forbidden:
            create_student_account(self.data, FakeDatabase(), {"role": "admin"})
        self.assertEqual(forbidden.exception.status_code, 403)

        db = FakeDatabase(existing=("20261234",))
        with self.assertRaises(HTTPException) as duplicate:
            create_student_account(self.data, db, {"role": "superadmin"})
        self.assertEqual(duplicate.exception.status_code, 409)
        self.assertEqual(len(db.statements), 1)
        self.assertEqual(db.commits, 0)


if __name__ == "__main__":
    unittest.main()
