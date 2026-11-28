from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=1)
    user_code: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class LoginResponse(BaseModel):
    message: str
    access_token: str
    token_type: str
    user_code: str
    full_name: str
    institutional_email: str
    role: str
    profile_photo: str | None = None


class ProfilePhotoUpdate(BaseModel):
    image_data: str = Field(..., min_length=1, max_length=2_800_000)