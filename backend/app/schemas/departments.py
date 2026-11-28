
from pydantic import BaseModel, Field


class DepartmentCreate(BaseModel):
    department_name: str = Field(
        ...,
        min_length=2,
        max_length=150
    )


class DepartmentUpdate(BaseModel):
    department_name: str = Field(
        ...,
        min_length=2,
        max_length=150
    )
