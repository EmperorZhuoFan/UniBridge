
from pydantic import BaseModel, Field
from typing import Literal


class ServiceRequestCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=5)
    category: str | None = None


class ServiceRequestUpdate(BaseModel):
    status: Literal[
        "pending",
        "in_progress",
        "resolved",
        "rejected",
    ]
    assigned_employee: str | None = None
    priority: Literal["low", "medium", "high", "urgent"] = "medium"
    resolution_note: str | None = None
