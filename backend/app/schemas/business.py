import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class BusinessCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    industry: str | None = Field(default=None, max_length=120)
    description: str | None = None
    target_customer: str | None = None
    location: str | None = None
    business_stage: str | None = None
    primary_goal: str | None = None
    website: str | None = None
    revenue_range: str | None = None
    demo_mode: bool = False


class BusinessUpdate(BaseModel):
    name: str | None = None
    industry: str | None = None
    description: str | None = None
    website: str | None = None


class BusinessOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    industry: str | None
    description: str | None
    target_customer: str | None
    location: str | None
    business_stage: str | None
    primary_goal: str | None
    website: str | None
    revenue_range: str | None
    demo_mode: bool
    currency: str
    ai_automation_rate: float
    created_at: datetime


class BusinessCreated(BaseModel):
    id: uuid.UUID
    name: str
    demo_mode: bool