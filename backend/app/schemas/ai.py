from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class GoalAnalysis(BaseModel):
    summary: str = Field(min_length=1)
    target_metric: str = Field(min_length=1)
    target_value: float = Field(gt=0)
    deadline: str | None = None
    assumptions: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)


class TaskSpec(BaseModel):
    title: str = Field(min_length=1)
    description: str | None = None
    agent_id: str = Field(min_length=1)
    priority: int = Field(ge=1, le=5, default=3)


class ExpectedMetric(BaseModel):
    metric: str
    value: float
    timeframe: str | None = None


class ApprovalRequirement(BaseModel):
    action: str
    reason: str
    risk_level: Literal["low", "medium", "high", "critical"] = "medium"


class Strategy(BaseModel):
    objective: str = Field(min_length=1)
    strategy_summary: str = Field(min_length=1)
    tasks: list[TaskSpec] = Field(min_length=1)
    recommended_agents: list[str] = Field(default_factory=list)
    expected_metrics: list[ExpectedMetric] = Field(default_factory=list)
    approval_requirements: list[ApprovalRequirement] = Field(default_factory=list)


class CEOPlanResult(BaseModel):
    goal_analysis: GoalAnalysis
    strategy: Strategy


class DecisionSchema(BaseModel):
    rationale: str = Field(min_length=1)
    action_type: str = Field(min_length=1)
    recommended_next_action: str | None = None
    expected_impact: str | None = None
    risk: str | None = None
    requires_approval: bool = False


class ResearchResult(BaseModel):
    summary: str
    segments: list[str] = Field(default_factory=list)
    competitors: list[str] = Field(default_factory=list)
    opportunities: list[str] = Field(default_factory=list)
    rationale: str = ""
    insights: list[str] = Field(default_factory=list)

    @field_validator("summary", mode="before")
    @classmethod
    def default_summary(cls, v: Any) -> Any:
        return v or "Market research completed."