import unittest

from fastapi import HTTPException

from app.modules import courses, student_intelligence


class FakeResult:
    def __init__(self, value=None):
        self.value = value

    def mappings(self):
        return self

    def all(self):
        return self.value or []

    def first(self):
        return self.value


class FakeDatabase:
    def __init__(self, *results):
        self.results = iter(results)
        self.statements = []

    def execute(self, query, params=None):
        self.statements.append((str(query), params))
        return FakeResult(next(self.results))


class CourseRoleScopingTests(unittest.TestCase):
    def test_professor_course_list_is_scoped_to_owned_courses(self):
        db = FakeDatabase([{"course_id": 7}])

        result = courses.get_courses(
            db, {"role": "professor", "user_code": "P-1"}
        )

        self.assertEqual(result, [{"course_id": 7}])
        self.assertIn("c.professor_code = :user_code", db.statements[0][0])
        self.assertEqual(db.statements[0][1], {"user_code": "P-1"})

    def test_student_course_list_requires_enrollment(self):
        db = FakeDatabase([])

        courses.get_courses(db, {"role": "student", "user_code": "S-1"})

        self.assertIn("course_enrollments", db.statements[0][0])
        self.assertEqual(db.statements[0][1], {"user_code": "S-1"})

    def test_employee_cannot_list_courses(self):
        with self.assertRaises(HTTPException) as raised:
            courses.get_courses(
                FakeDatabase(), {"role": "employee", "user_code": "E-1"}
            )

        self.assertEqual(raised.exception.status_code, 403)

    def test_student_cannot_read_course_without_enrollment(self):
        db = FakeDatabase(
            {"course_id": 7, "professor_code": "P-1"},
            None,
        )

        with self.assertRaises(HTTPException) as raised:
            courses.get_course(
                7, db, {"role": "student", "user_code": "S-1"}
            )

        self.assertEqual(raised.exception.status_code, 404)

    def test_professor_student_intelligence_access_requires_shared_course(self):
        professor = {"role": "professor", "user_code": "P-1"}

        student_intelligence.ensure_student_access(
            FakeDatabase((1,)), "S-1", professor
        )
        with self.assertRaises(HTTPException) as raised:
            student_intelligence.ensure_student_access(
                FakeDatabase(None), "S-2", professor
            )

        self.assertEqual(raised.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
