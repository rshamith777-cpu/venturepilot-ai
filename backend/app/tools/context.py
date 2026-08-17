import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.business import Business
from app.models.goal import BusinessGoal, GoalPlan, PlanTask
from app.tools.base import BaseTool, ToolDefinition, ToolError, ToolResult


class BusinessContextTool(BaseTool):
    definition = ToolDefinition(
        name="business_context_tool",
        required_scope="read:internal",
        sensitive=False,
        simulated_ok=True,
        description="Retrieve structured business profile data.",
    )

    def __init__(self, db: AsyncSession, business_id: uuid.UUID):
        self.db = db
        self.business_id = business_id

    async def execute(self, agent_scope: str, input_data: dict) -> ToolResult:
        if agent_scope not in ("read:internal", "admin:full"):
            raise ToolError("scope violation", permission_denied=True)
        biz = await self.db.get(Business, self.business_id)
        if not biz:
            raise ToolError("business not found")
        return ToolResult(
            output={
                "id": str(biz.id),
                "name": biz.name,
                "industry": biz.industry,
                "description": biz.description,
                "target_customer": biz.target_customer,
                "location": biz.location,
                "business_stage": biz.business_stage,
                "primary_goal": biz.primary_goal,
                "website": biz.website,
                "revenue_range": biz.revenue_range,
                "demo_mode": biz.demo_mode,
            },
            simulated=biz.demo_mode,
        )


class GoalContextTool(BaseTool):
    definition = ToolDefinition(
        name="goal_context_tool",
        required_scope="read:internal",
        sensitive=False,
        simulated_ok=True,
        description="Retrieve goal and plan context for an agent run.",
    )

    def __init__(self, db: AsyncSession, business_id: uuid.UUID):
        self.db = db
        self.business_id = business_id

    async def execute(self, agent_scope: str, input_data: dict) -> ToolResult:
        if agent_scope not in ("read:internal", "admin:full"):
            raise ToolError("scope violation", permission_denied=True)
        goal_id = input_data.get("goal_id")
        if not goal_id:
            raise ToolError("goal_id required")
        goal = await self.db.scalar(
            select(BusinessGoal).where(
                BusinessGoal.id == uuid.UUID(str(goal_id)),
                BusinessGoal.business_id == self.business_id,
            )
        )
        if not goal:
            raise ToolError("goal not found or not owned by business")
        plan = await self.db.scalar(
            select(GoalPlan).where(GoalPlan.goal_id == goal.id)
        )
        tasks = []
        if plan:
            tasks = list(await self.db.scalars(select(PlanTask).where(PlanTask.plan_id == plan.id)))
        return ToolResult(
            output={
                "goal": {
                    "id": str(goal.id),
                    "title": goal.title,
                    "target_metric": goal.target_metric,
                    "target_value": float(goal.target_value or 0),
                    "timeframe": goal.timeframe,
                    "priority": goal.priority,
                    "status": goal.status,
                },
                "plan": (
                    {
                        "id": str(plan.id),
                        "status": plan.status,
                        "task_count": len(tasks),
                    }
                    if plan
                    else None
                ),
                "tasks": [
                    {
                        "id": str(t.id),
                        "title": t.title,
                        "agent_id": t.agent_id,
                        "status": t.status,
                    }
                    for t in tasks
                ],
            },
            simulated=goal.status == "active" and False or False,
        )


class AnalyticsContextTool(BaseTool):
    definition = ToolDefinition(
        name="analytics_context_tool",
        required_scope="read:analytics",
        sensitive=False,
        simulated_ok=True,
        description="Retrieve current aggregate metrics for the business.",
    )

    def __init__(self, db: AsyncSession, business_id: uuid.UUID):
        self.db = db
        self.business_id = business_id

    async def execute(self, agent_scope: str, input_data: dict) -> ToolResult:
        allowed = agent_scope in ("read:analytics", "admin:full", "read:internal")
        if not allowed:
            raise ToolError("scope violation", permission_denied=True)
        from app.services.analytics import compute_overview

        overview = await compute_overview(self.db, self.business_id)
        return ToolResult(
            output={
                "total_goals": overview.total_goals,
                "completed_tasks": overview.completed_tasks,
                "agent_runs": overview.agent_runs,
                "successful_agent_runs": overview.successful_agent_runs,
                "tool_calls": overview.tool_calls,
                "ai_automation_rate": overview.ai_automation_rate,
            }
        )