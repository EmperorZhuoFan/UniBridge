
from pydantic import BaseModel, EmailStr, Field
from typing import Literal


class UserCreate(BaseModel):
    user_code: str = Field(..., min_length=1, max_length=30)
    full_name: str = Field(..., min_length=2, max_length=150)
    institutional_email: EmailStr
    role: Literal["student", "professor", "employee", "admin", "superadmin"]
    password: str = Field(..., min_length=8)


class StudentAccountCreate(BaseModel):
    user_code: str = Field(..., min_length=1, max_length=30)
    full_name: str = Field(..., min_length=2, max_length=150)
    institutional_email: EmailStr
    program: str = Field(..., min_length=1, max_length=100)
    phone: str | None = Field(default=None, max_length=18)


class UserUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    institutional_email: EmailStr
    role: Literal["student", "professor", "employee", "admin", "superadmin"]
