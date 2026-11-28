import base64
import unittest

from app.core.profile_photos import MAX_PROFILE_PHOTO_BYTES, normalize_profile_photo
from app.modules.auth import remove_my_profile_photo, update_my_profile_photo
from app.schemas.auth import ProfilePhotoUpdate


class ProfilePhotoValidationTests(unittest.TestCase):
    def test_accepts_jpeg_data_url(self):
        image = b"\xff\xd8\xff\x00"
        data_url = f"data:image/jpeg;base64,{base64.b64encode(image).decode()}"

        self.assertEqual(normalize_profile_photo(data_url), data_url)

    def test_rejects_non_image_data_url(self):
        with self.assertRaises(ValueError):
            normalize_profile_photo("data:text/plain;base64,aGVsbG8=")

    def test_rejects_mismatched_image_signature(self):
        image = base64.b64encode(b"not an image").decode()

        with self.assertRaises(ValueError):
            normalize_profile_photo(f"data:image/jpeg;base64,{image}")

    def test_rejects_images_over_two_megabytes(self):
        image = b"\xff\xd8\xff" + (b"x" * MAX_PROFILE_PHOTO_BYTES)
        encoded = base64.b64encode(image).decode()

        with self.assertRaises(ValueError):
            normalize_profile_photo(f"data:image/jpeg;base64,{encoded}")


class FakeDatabase:
    def __init__(self):
        self.statements = []
        self.commits = 0

    def execute(self, query, params=None):
        self.statements.append((str(query), params))

    def commit(self):
        self.commits += 1


class ProfilePhotoEndpointTests(unittest.TestCase):
    def test_saves_photo_for_authenticated_user(self):
        encoded = base64.b64encode(b"\xff\xd8\xff\x00").decode()
        image_data = f"data:image/jpeg;base64,{encoded}"
        db = FakeDatabase()
        user = {
            "user_code": "S-1",
            "full_name": "Student One",
            "institutional_email": "student@unibridge.edu",
            "role": "student",
        }

        result = update_my_profile_photo(ProfilePhotoUpdate(image_data=image_data), user, db)

        self.assertEqual(result["profile_photo"], image_data)
        self.assertEqual(db.commits, 1)
        self.assertEqual(db.statements[0][1], {"photo": image_data, "user_code": "S-1"})

    def test_removes_photo_for_authenticated_user(self):
        db = FakeDatabase()
        user = {
            "user_code": "S-1",
            "full_name": "Student One",
            "institutional_email": "student@unibridge.edu",
            "role": "student",
        }

        result = remove_my_profile_photo(user, db)

        self.assertIsNone(result["profile_photo"])
        self.assertEqual(db.commits, 1)
        self.assertEqual(db.statements[0][1], {"user_code": "S-1"})


if __name__ == "__main__":
    unittest.main()
