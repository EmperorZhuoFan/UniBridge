from datetime import date
from pydantic import BaseModel, Field
from typing import Literal


class OpportunityCreate(BaseModel):
    opportunity_id: str = Field(..., min_length=1, max_length=30)
    title: str = Field(..., min_length=2, max_length=200)
    type: str = Field(..., min_length=1, max_length=50)
    description: str
    provider: str = Field(..., min_length=1, max_length=150)
    deadline: date
    required_skills: str | None = None
    eligibility: str | None = None


class OpportunityApplicationCreate(BaseModel):
    opportunity_id: str = Field(..., min_length=1, max_length=30)


class OpportunityApplicationUpdate(BaseModel):
    status: Literal["pending", "accepted", "rejected"]
