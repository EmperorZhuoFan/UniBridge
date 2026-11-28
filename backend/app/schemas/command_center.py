
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None


class ProjectUpdate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    status: Literal["active", "completed", "on_hold"]


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    project_id: int | None = Field(default=None, gt=0)
    priority: Literal["low", "medium", "high"] = "medium"
    due_date: datetime | None = None


class TaskUpdate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    project_id: int | None = None
    priority: Literal["low", "medium", "high"]
    status: Literal["pending", "in_progress", "completed"]
    due_date: datetime | None = None


class NoteCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    content: str | None = None


class NoteUpdate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    content: str | None = None


class GoalCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    target_date: date | None = None


class GoalUpdate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    target_date: date | None = None
    status: Literal["active", "completed", "cancelled"]


class EventCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    start_time: datetime
    end_time: datetime | None = None
    location: str | None = Field(default=None, max_length=200)


class EventUpdate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str | None = None
    start_time: datetime
    end_time: datetime | None = None
    location: str | None = Field(default=None, max_length=200)