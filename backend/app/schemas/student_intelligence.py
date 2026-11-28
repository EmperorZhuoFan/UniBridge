
from datetime import date, datetime
from decimal import Decimal
import re
from typing import Annotated
from pydantic import BaseModel, Field, field_validator
from typing import Literal


ProfileTag = Annotated[str, Field(min_length=1, max_length=80)]


class StudentProfileUpdate(BaseModel):
    phone: str = Field(..., min_length=8, max_length=18)
    about: str = Field(default="", max_length=160)
    skills: list[ProfileTag] = Field(default_factory=list, max_length=30)
    interests: list[ProfileTag] = Field(default_factory=list, max_length=30)

    @field_validator("phone")
    @classmethod
    def phone_must_be_valid(cls, value: str) -> str:
        if not re.fullmatch(r"\+?[\d\s-]{8,18}", value.strip()):
            raise ValueError("Enter a valid mobile number.")
        return value.strip()


class SkillCreate(BaseModel):
    skill_name: str = Field(..., min_length=1, max_length=100)
    proficiency: Literal["beginner", "intermediate", "advanced"] = "beginner"


class SkillUpdate(BaseModel):
    skill_name: str = Field(..., min_length=1, max_length=100)
    proficiency: Literal["beginner", "intermediate", "advanced"]


class AchievementCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    achievement_type: str | None = Field(default=None, max_length=50)
    issuing_organization: str | None = Field(default=None, max_length=150)
    achievement_date: date | None = None


class AssessmentCreate(BaseModel):
    assessment_name: str = Field(..., min_length=2, max_length=200)
    category: str | None = Field(default=None, max_length=100)
    score: Decimal = Field(..., ge=0)
    maximum_score: Decimal = Field(..., gt=0)


class AchievementVerification(BaseModel):
    verified: bool
