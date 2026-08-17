import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class GoalCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    description: str | None = None
    target_metric: str = Field(min_length=2, max_length=120)
    target_value: float = Field(gt=0)
    timeframe: str | None = None
    deadline: datetime | None = None
    priority: str = Field(default="medium")

    @model_validator(mode="after")
    def check_deadline_in_future(self) -> "GoalCreate":
        if self.deadline is not None and self.deadline.tzinfo is None:
            from datetime import timezone

            self.deadline = self.deadline.replace(tzinfo=timezone.utc)
        return self


class GoalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    target_metric: str
    target_value: float
    timeframe: str | None
    deadline: datetime | None
    priority: str
    status: str
    progress_value: float
    progress_pct: float
    strategy: dict | None
    created_at: datetime


class GoalExecuteResponse(BaseModel):
    plan_id: uuid.UUID | None = None
    status: str = "planning"


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    plan_id: uuid.UUID
    agent_id: str
    title: str
    priority: int
    status: str
    input_json: dict | None
    output_json: dict | None
    error: str | None
    approval_id: uuid.UUID | None
    created_at: datetime
    started_at: datetime | None
    completed_at: datetime | None


class PlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    goal_id: uuid.UUID
    strategy: dict | None
    tasks_json: dict | None
    status: str
    created_at: datetime
    tasks: list[TaskOut] = Field(default_factory=list)


class GoalDetailOut(BaseModel):
    goal: GoalOut
    plan: PlanOut | None
    metrics: list[dict] = Field(default_factory=list)