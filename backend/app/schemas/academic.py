
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


class AssignmentCreate(BaseModel):
    course_id: int = Field(..., gt=0)
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    due_date: datetime | None = None


class SubmissionCreate(BaseModel):
    assignment_id: int = Field(..., gt=0)
    submission_text: str | None = None
    file_url: str | None = None


class GradeCreate(BaseModel):
    student_code: str
    course_id: int = Field(..., gt=0)
    grade: Decimal = Field(..., ge=0)
    assessment_name: str = Field(..., min_length=1, max_length=150)


class AttendanceCreate(BaseModel):
    student_code: str
    course_id: int = Field(..., gt=0)
    attendance_date: date = Field(default_factory=date.today)
    status: Literal["present", "absent", "late"]


class AnnouncementCreate(BaseModel):
    course_id: int = Field(..., gt=0)
    title: str = Field(..., min_length=2, max_length=200)
    content: str = Field(..., min_length=1)


class MaterialCreate(BaseModel):
    course_id: int = Field(..., gt=0)
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    file_url: str = Field(..., min_length=1)
