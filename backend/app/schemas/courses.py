
from pydantic import BaseModel, Field


class CourseCreate(BaseModel):
    course_code: str = Field(..., min_length=1, max_length=30)
    course_name: str = Field(..., min_length=2, max_length=150)
    credit_hours: int = Field(..., gt=0)
    department_id: int = Field(..., gt=0)
    professor_code: str | None = None


class CourseUpdate(BaseModel):
    course_name: str = Field(..., min_length=2, max_length=150)
    credit_hours: int = Field(..., gt=0)
    department_id: int = Field(..., gt=0)
    professor_code: str | None = None
