import uuid
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict


class AgentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    purpose: str | None
    allowed_tools: list
    permission_scope: str
    status: str
    last_run_at: datetime | None = None


class AgentRunOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    business_id: uuid.UUID
    agent_id: str
    goal_id: uuid.UUID | None
    plan_task_id: uuid.UUID | None
    status: str
    input_json: dict | None
    output_json: dict | None
    started_at: datetime | None
    completed_at: datetime | None
    error: str | None
    prompt_tokens: int
    total_tokens: int
    model: str | None


class ToolOut(BaseModel):
    name: str
    required_scope: str
    sensitive: bool
    simulated_ok: bool
    description: str | None


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    type: str
    actor: str | None
    status: str | None
    detail: dict | None
    simulated: bool
    goal_id: uuid.UUID | None
    plan_id: uuid.UUID | None
    task_id: uuid.UUID | None
    agent_id: str | None
    agent_run_id: uuid.UUID | None
    approval_id: uuid.UUID | None
    created_at: datetime


class ApprovalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    business_id: uuid.UUID
    agent_id: str | None
    goal_id: uuid.UUID | None
    task_id: uuid.UUID | None
    action: str
    reason: str | None
    ai_recommendation: str | None
    expected_impact: str | None
    risk_level: str
    status: str
    requested_by: str
    requested_at: datetime
    reviewed_at: datetime | None
    review_note: str | None


class ApprovalAction(BaseModel):
    review_note: str | None = None


class DecisionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    business_id: uuid.UUID
    goal_id: uuid.UUID | None
    agent_id: str | None
    rationale: str
    action_type: str
    recommended_next_action: str | None
    expected_impact: str | None
    risk: str | None
    requires_approval: bool
    approval_id: uuid.UUID | None
    applied: bool
    created_at: datetime


class AnalyticsOverview(BaseModel):
    total_goals: int = 0
    completed_tasks: int = 0
    failed_tasks: int = 0
    agent_runs: int = 0
    successful_agent_runs: int = 0
    tool_calls: int = 0
    successful_tool_calls: int = 0
    approval_requests: int = 0
    pending_approvals: int = 0
    human_interventions: int = 0
    ai_automation_rate: float = 0
    event_count: int = 0


class AIStatus(BaseModel):
    provider: str
    configured: bool
    model: str | None = None
    message: str | None = None


class LoggedInBusiness(BaseModel):
    id: uuid.UUID
    name: str
    demo_mode: bool
    ai_automation_rate: float


class GoalProgressOut(BaseModel):
    id: uuid.UUID
    title: str
    target_metric: str
    target_value: float
    progress_value: float
    progress_pct: float
    status: str