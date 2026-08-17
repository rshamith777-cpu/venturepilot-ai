import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.agent import AgentRun, ToolCall
from app.models.decision import AnalyticsEvent, Approval
from app.models.event import ExecutionEvent
from app.models.goal import BusinessGoal, GoalPlan, PlanTask
from app.schemas.common import AnalyticsOverview


async def record_analytics_event(
    db: AsyncSession,
    *,
    business_id: uuid.UUID,
    event_type: str,
    metric_key: str | None,
    value_json: dict[str, Any],
) -> AnalyticsEvent:
    event = AnalyticsEvent(
        business_id=business_id,
        event_type=event_type,
        metric_key=metric_key,
        value_json=value_json,
        recorded_at=datetime.now(timezone.utc),
    )
    db.add(event)
    await db.flush()
    return event


async def _plan_ids_for_business(db: AsyncSession, business_id: uuid.UUID):
    subq = (
        select(GoalPlan.id)
        .join(BusinessGoal, GoalPlan.goal_id == BusinessGoal.id)
        .where(BusinessGoal.business_id == business_id)
    )
    return subq


async def compute_overview(db: AsyncSession, business_id: uuid.UUID) -> AnalyticsOverview:
    goals = await db.scalar(
        select(func.count(BusinessGoal.id)).where(BusinessGoal.business_id == business_id)
    )
    plan_ids = await _plan_ids_for_business(db, business_id)

    completed_tasks = await db.scalar(
        select(func.count(PlanTask.id)).where(
            PlanTask.status == "completed", PlanTask.plan_id.in_(plan_ids)
        )
    )
    failed_tasks = await db.scalar(
        select(func.count(PlanTask.id)).where(
            PlanTask.status == "failed", PlanTask.plan_id.in_(plan_ids)
        )
    )
    agent_runs = await db.scalar(
        select(func.count(AgentRun.id)).where(AgentRun.business_id == business_id)
    )
    successful_runs = await db.scalar(
        select(func.count(AgentRun.id)).where(
            AgentRun.business_id == business_id, AgentRun.status == "completed"
        )
    )
    tool_calls = await db.scalar(
        select(func.count(ToolCall.id)).where(ToolCall.business_id == business_id)
    )
    successful_tool_calls = await db.scalar(
        select(func.count(ToolCall.id)).where(
            ToolCall.business_id == business_id, ToolCall.error.is_(None)
        )
    )
    approval_requests = await db.scalar(
        select(func.count(Approval.id)).where(Approval.business_id == business_id)
    )
    pending_approvals = await db.scalar(
        select(func.count(Approval.id)).where(
            Approval.business_id == business_id, Approval.status == "pending"
        )
    )
    event_count = await db.scalar(
        select(func.count(ExecutionEvent.id)).where(
            ExecutionEvent.business_id == business_id
        )
    )

    # AI Automation Rate = eligible AI-completed actions / total eligible actions.
    ai_completed = int(agent_runs or 0)
    total_eligible = int(agent_runs or 0) + int(tool_calls or 0)
    rate = ai_completed / total_eligible if total_eligible else 0.0

    return AnalyticsOverview(
        total_goals=int(goals or 0),
        completed_tasks=int(completed_tasks or 0),
        failed_tasks=int(failed_tasks or 0),
        agent_runs=int(agent_runs or 0),
        successful_agent_runs=int(successful_runs or 0),
        tool_calls=int(tool_calls or 0),
        successful_tool_calls=int(successful_tool_calls or 0),
        approval_requests=int(approval_requests or 0),
        pending_approvals=int(pending_approvals or 0),
        ai_automation_rate=round(rate, 4),
        event_count=int(event_count or 0),
    )


async def refresh_automation_rate(db: AsyncSession, business_id: uuid.UUID) -> float:
    overview = await compute_overview(db, business_id)
    rate = overview.ai_automation_rate
    await record_analytics_event(
        db,
        business_id=business_id,
        event_type="metric_updated",
        metric_key="ai_automation_rate",
        value_json={"rate": rate},
    )
    return rate