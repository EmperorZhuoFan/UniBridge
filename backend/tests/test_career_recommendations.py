import unittest
from datetime import date

from app.modules.career import get_recommendations
from app.modules.student_intelligence import update_student_profile
from app.schemas.student_intelligence import StudentProfileUpdate
from app.services.career_recommendation import build_features, matched_skills


class FakeResult:
    def __init__(self, rows=None):
        self.rows = rows
        self.rowcount = 1

    def mappings(self):
        return self

    def all(self):
        return self.rows


class FakeDatabase:
    def __init__(self, *results):
        self.results = iter(results)
        self.statements = []
        self.commits = 0
        self.rollbacks = 0

    def execute(self, query, params=None):
        self.statements.append((str(query), params))
        return FakeResult(next(self.results))

    def commit(self):
        self.commits += 1

    def rollback(self):
        self.rollbacks += 1


class CareerRecommendationTests(unittest.TestCase):
    def test_features_match_skill_and_interest_terms_without_case_sensitivity(self):
        features = build_features(
            ["python", "SQL"],
            ["Data Analytics"],
            "Python, Power BI",
            "Data analytics Python internship",
        )

        self.assertEqual(features, [0.5, 1.0, 0.5])
        self.assertEqual(
            matched_skills(["python", "SQL"], "Python, Power BI"),
            ["python"],
        )

    def test_endpoint_returns_only_open_profile_matches(self):
        db = FakeDatabase(
            [{"skill_name": "Python"}, {"skill_name": "SQL"}],
            [{"interest_name": "Data Analytics"}],
            [
                {
                    "opportunity_id": "DATA-1",
                    "title": "Data Analyst Python Intern",
                    "type": "Internship",
                    "provider": "Example Org",
                    "description": "Analyze datasets.",
                    "deadline": date(2027, 1, 1),
                    "required_skills": "Python, SQL",
                    "eligibility": None,
                },
                {
                    "opportunity_id": "DESIGN-1",
                    "title": "Graphic Designer",
                    "type": "Job",
                    "provider": "Example Org",
                    "description": "Create visual assets.",
                    "deadline": date(2027, 1, 1),
                    "required_skills": "Illustrator, Figma",
                    "eligibility": None,
                },
            ],
        )

        result = get_recommendations(db, {"user_code": "S-1"})

        self.assertEqual([item["opportunity_id"] for item in result], ["DATA-1"])
        self.assertGreaterEqual(result[0]["match_score"], 50)
        self.assertEqual(result[0]["matched_skills"], ["Python", "SQL"])
        self.assertTrue(result[0]["method"].startswith("demo_"))
        self.assertEqual(db.statements[0][1], {"student_code": "S-1"})

    def test_profile_update_saves_phone_about_and_deduplicated_tags(self):
        db = FakeDatabase(
            [],
            [{"skill_name": "Python"}],
            [],
            [],
            [],
            [],
            [],
        )
        data = StudentProfileUpdate(
            phone="+962 79 555 0142",
            about="Student bio",
            skills=["Python", " python "],
            interests=["Machine Learning"],
        )

        result = update_student_profile(
            data,
            db,
            {"role": "student", "user_code": "S-1"},
        )

        self.assertEqual(result["skills"], ["Python"])
        self.assertEqual(result["interests"], ["Machine Learning"])
        self.assertEqual(db.commits, 1)
        self.assertEqual(db.rollbacks, 0)
        self.assertEqual(db.statements[0][1]["phone"], "+962 79 555 0142")
        self.assertEqual(db.statements[5][1], [{"student_code": "S-1", "value": "Python"}])


if __name__ == "__main__":
    unittest.main()
