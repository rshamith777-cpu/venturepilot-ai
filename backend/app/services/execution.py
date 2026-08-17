import logging
import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.registry import AgentRegistry
from app.models.decision import Approval, Decision
from app.models.goal import BusinessGoal, GoalPlan, PlanTask
from app.models.agent import AgentRun
from app.tools.registry import ToolRegistry
from app.services import ceo
from app.services.analytics import record_analytics_event
from app.services.events import record_event

logger = logging.getLogger("venturepilot.execution")


async def execute_goal(db: AsyncSession, goal_id: uuid.UUID) -> dict:
    """Orchestrate the full loop for a goal:
    plan (if none) -> run pending tasks via agents/tools -> decision."""
    goal = await db.get(BusinessGoal, goal_id)
    if goal is None:
        raise ValueError("goal not found")
    business_id = goal.business_id

    plan = await db.scalar(
        select(GoalPlan).where(GoalPlan.goal_id == goal_id)
    )
    if plan is None:
        plan = await ceo.interpret_and_plan(db, goal_id)
        await db.commit()

    registry = AgentRegistry()
    tool_registry = ToolRegistry(db=db, business_id=business_id)
    task_ctx = {
        "tool_registry": tool_registry,
        "available_tools": tool_registry.list_definitions(),
        "business_id": str(business_id),
        "goal_id": str(goal_id),
    }

    tasks = list(
        await db.scalars(
            select(PlanTask).where(
                PlanTask.plan_id == plan.id, PlanTask.status == "pending"
            )
        )
    )
    completed = 0
    failed = 0

    for task in tasks:
        result = await _run_task(
            db, registry, tool_registry, task_ctx, task, goal_id, business_id
        )
        if result.status == "completed":
            completed += 1
        else:
            failed += 1
        await db.flush()

    await db.commit()

    # Analytics + decision
    context = {
        "completed_tasks": completed,
        "failed_tasks": failed,
        "goal_id": str(goal_id),
    }
    await record_analytics_event(
        db,
        business_id=business_id,
        event_type="goal_executed",
        metric_key=None,
        value_json=context,
    )
    decision_schema = await ceo.make_decision(
        db, business_id=business_id, goal_id=goal_id, agent_id="ceo", context=context
    )

    decision = Decision(
        business_id=business_id,
        goal_id=goal_id,
        agent_id="ceo",
        rationale=decision_schema.rationale,
        action_type=decision_schema.action_type,
        recommended_next_action=decision_schema.recommended_next_action,
        expected_impact=decision_schema.expected_impact,
        risk=decision_schema.risk,
        requires_approval=decision_schema.requires_approval,
    )
    db.add(decision)
    await db.flush()

    approval_id = None
    if decision_schema.requires_approval:
        approval = Approval(
            business_id=business_id,
            goal_id=goal_id,
            agent_id="ceo",
            action=decision_schema.action_type,
            reason=decision_schema.rationale,
            ai_recommendation=decision_schema.recommended_next_action,
            expected_impact=decision_schema.expected_impact,
            risk_level="medium",
            status="pending",
        )
        db.add(approval)
        await db.flush()
        approval_id = approval.id
        decision.approval_id = approval.id
        await record_event(
            db,
            business_id=business_id,
            event_type="approval_requested",
            actor="ai",
            detail={
                "approval_id": str(approval.id),
                "action": approval.action,
                "goal_id": str(goal_id),
            },
            goal_id=goal_id,
            approval_id=approval.id,
        )

    await db.commit()
    return {
        "plan_id": str(plan.id),
        "completed_tasks": completed,
        "failed_tasks": failed,
        "decision_id": str(decision.id),
        "approval_id": str(approval_id) if approval_id else None,
    }


async def _run_task(
    db: AsyncSession,
    registry: AgentRegistry,
    tool_registry: ToolRegistry,
    task_ctx: dict,
    task: PlanTask,
    goal_id: uuid.UUID,
    business_id: uuid.UUID,
) -> AgentRun:
    agent = registry.get(task.agent_id)
    if agent is None:
        await _mark_task_failed(
            db, task, business_id, goal_id, f"unknown agent {task.agent_id}"
        )
        return AgentRun(
            agent_id=task.agent_id,
            business_id=business_id,
            goal_id=goal_id,
            plan_task_id=task.id,
            status="failed",
            error=f"unknown agent {task.agent_id}",
        )

    if getattr(agent, "status_hint", None) == "planned":
        await _mark_task_failed(
            db, task, business_id, goal_id,
            f"agent {task.agent_id} is planned, not yet implemented",
        )
        return AgentRun(
            agent_id=task.agent_id,
            business_id=business_id,
            goal_id=goal_id,
            plan_task_id=task.id,
            status="failed",
            error="agent is planned, not yet implemented",
        )

    agent_run = AgentRun(
        business_id=business_id,
        goal_id=goal_id,
        agent_id=agent.id,
        plan_task_id=task.id,
        status="running",
        input_json=task.input_json,
        started_at=datetime.now(timezone.utc),
    )
    db.add(agent_run)
    task.status = "running"
    task.started_at = datetime.now(timezone.utc)
    await db.flush()

    await record_event(
        db,
        business_id=business_id,
        event_type="agent_started",
        actor="ai",
        detail={
            "task_id": str(task.id),
            "agent_id": agent.id,
            "agent_run_id": str(agent_run.id),
        },
        goal_id=goal_id,
        task_id=task.id,
        agent_id=agent.id,
        agent_run_id=agent_run.id,
    )

    try:
        result = await agent.run(
            context={"tool_registry": tool_registry, **task_ctx},
            input_data={"goal_id": str(goal_id), "task_id": str(task.id)},
        )
    except Exception as exc:
        result = None
        logger.exception("agent %s raised", agent.id)
        await _mark_task_failed(
            db, task, business_id, goal_id, f"agent raised: {exc}"
        )
        agent_run.status = "failed"
        agent_run.error = str(exc)
        agent_run.completed_at = datetime.now(timezone.utc)
        await db.flush()
        return agent_run

    agent_run.status = result.status
    agent_run.output_json = result.output
    agent_run.error = result.error
    agent_run.completed_at = datetime.now(timezone.utc)
    agent_run.prompt_tokens = result.prompt_tokens
    agent_run.total_tokens = result.total_tokens
    agent_run.model = result.model

    for action in result.actions:
        await record_event(
            db,
            business_id=business_id,
            event_type=(
                "tool_called" if action.error is None else "tool_failed"
            ),
            actor="ai",
            status="ok" if action.error is None else "error",
            detail={
                "tool_name": action.tool_name,
                "task_id": str(task.id),
                "agent_id": agent.id,
                "error": action.error,
            },
            goal_id=goal_id,
            task_id=task.id,
            agent_id=agent.id,
            agent_run_id=agent_run.id,
        )

    if result.status == "completed":
        task.status = "completed"
        task.output_json = result.output
        task.completed_at = datetime.now(timezone.utc)
        await record_event(
            db,
            business_id=business_id,
            event_type="agent_completed",
            actor="ai",
            detail={
                "task_id": str(task.id),
                "agent_id": agent.id,
                "agent_run_id": str(agent_run.id),
                "provider": result.model,
            },
            goal_id=goal_id,
            task_id=task.id,
            agent_id=agent.id,
            agent_run_id=agent_run.id,
        )
    else:
        await _mark_task_failed(
            db, task, business_id, goal_id, result.error or "agent failed"
        )
        agent_run.status = "failed"

    await db.flush()
    return agent_run


async def _mark_task_failed(
    db: AsyncSession, task: PlanTask, business_id: uuid.UUID, goal_id: uuid.UUID, error: str
) -> None:
    task.status = "failed"
    task.error = error
    task.completed_at = datetime.now(timezone.utc)
    await record_event(
        db,
        business_id=business_id,
        event_type="task_failed",
        actor="system",
        status="error",
        detail={"task_id": str(task.id), "error": error},
        goal_id=goal_id,
        task_id=task.id,
    )
    await db.flush()