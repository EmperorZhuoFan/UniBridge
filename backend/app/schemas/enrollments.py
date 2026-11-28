
from pydantic import BaseModel, Field


class EnrollmentCreate(BaseModel):
    student_code: str = Field(..., min_length=1, max_length=30)
    course_id: int = Field(..., gt=0)
