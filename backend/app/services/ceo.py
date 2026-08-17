import json
import logging
import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.errors import AIFailure
from app.ai.provider import get_provider
from app.models.business import Business
from app.models.goal import BusinessGoal, GoalPlan, PlanTask
from app.schemas.ai import CEOPlanResult, DecisionSchema
from app.services.events import record_event

logger = logging.getLogger("venturepilot.ceo")


def _build_goal_context(goal: BusinessGoal, business: Business) -> dict:
    return {
        "goal": {
            "id": str(goal.id),
            "title": goal.title,
            "description": goal.description,
            "target_metric": goal.target_metric,
            "target_value": float(goal.target_value or 0),
            "timeframe": goal.timeframe,
            "deadline": goal.deadline.isoformat() if goal.deadline else None,
            "priority": goal.priority,
            "status": goal.status,
        },
        "business": {
            "id": str(business.id),
            "name": business.name,
            "industry": business.industry,
            "description": business.description,
            "target_customer": business.target_customer,
            "location": business.location,
            "business_stage": business.business_stage,
            "primary_goal": business.primary_goal,
            "revenue_range": business.revenue_range,
            "demo_mode": business.demo_mode,
        },
        "available_agents": [
            "research",
            "prospecting",
            "sales_intelligence",
            "marketing",
            "analytics",
        ],
    }


async def _fallback_plan(
    goal: BusinessGoal, business: Business
) -> CEOPlanResult:
    """Deterministic fallback plan when Gemini is unavailable or fails.
    Never recorded as Gemini."""
    return CEOPlanResult.model_validate(
        {
            "goal_analysis": {
                "summary": (
                    f"Goal: {goal.title}. Business: {business.name} "
                    f"({business.industry or 'unknown industry'})."
                ),
                "target_metric": goal.target_metric,
                "target_value": float(goal.target_value or 0),
                "deadline": goal.timeframe,
                "assumptions": [
                    "Fallback planning active; no Gemini API key configured."
                ],
                "risks": ["Limited strategic depth without AI analysis."],
            },
            "strategy": {
                "objective": f"Acquire {goal.target_value} {goal.target_metric}",
                "strategy_summary": (
                    "Market research first, then prospect qualified leads, "
                    "then launch an outreach campaign. Re-evaluate with analytics."
                ),
                "tasks": [
                    {
                        "title": "Analyze market context",
                        "description": (
                            f"Review business profile and goal "
                            f"'{goal.title}' to identify market segments."
                        ),
                        "agent_id": "research",
                        "priority": 1,
                    },
                    {
                        "title": "Prospect qualified leads",
                        "description": (
                            f"Build a lead list matching {business.target_customer or 'the target customer'} "
                            f"toward {goal.target_value} {goal.target_metric}."
                        ),
                        "agent_id": "prospecting",
                        "priority": 2,
                    },
                ],
                "recommended_agents": ["research", "prospecting"],
                "expected_metrics": [
                    {
                        "metric": goal.target_metric,
                        "value": float(goal.target_value or 0),
                        "timeframe": goal.timeframe,
                    }
                ],
                "approval_requirements": [],
            },
        }
    )


async def interpret_and_plan(db: AsyncSession, goal_id: uuid.UUID) -> GoalPlan:
    """AI CEO: interpret goal, produce a validated plan, persist plan + tasks,
    and emit plan_created / task_created events."""
    goal = await db.get(BusinessGoal, goal_id)
    if not goal:
        raise ValueError("goal not found")
    business = await db.get(Business, goal.business_id)
    if not business:
        raise ValueError("business not found")

    context = _build_goal_context(goal, business)
    provider = get_provider()

    plan_data: CEOPlanResult
    provider_name = provider.name
    usage = None

    if provider.name != "fallback":
        try:
            system = (
                "You are the AI CEO of VenturePilot. Interpret the business goal "
                "and produce a validated execution plan. Respond ONLY with JSON "
                "matching the schema. Do not fabricate external data."
            )
            user = (
                "Given this business and goal, produce a goal analysis and strategy.\n"
                f"CONTEXT:\n{json.dumps(context, default=str)}\n"
            )
            result = await provider.generate_structured(CEOPlanResult, system, user)
            plan_data = result.data
            usage = result.usage
            provider_name = result.usage.provider or provider.name
        except AIFailure as exc:
            logger.warning("AI Provider %s plan failed; using deterministic fallback: %s", provider.name, exc)
            plan_data = await _fallback_plan(goal, business)
            provider_name = "fallback"
    else:
        plan_data = await _fallback_plan(goal, business)
        provider_name = "fallback"

    plan = GoalPlan(
        goal_id=goal.id,
        strategy=plan_data.strategy.model_dump(),
        tasks_json={
            "tasks": [t.model_dump() for t in plan_data.strategy.tasks],
            "provider": provider_name,
        },
        status="active",
    )
    db.add(plan)
    await db.flush()

    await record_event(
        db,
        business_id=goal.business_id,
        event_type="plan_created",
        actor="ai",
        detail={
            "goal_id": str(goal.id),
            "plan_id": str(plan.id),
            "provider": provider_name,
            "task_count": len(plan_data.strategy.tasks),
        },
        goal_id=goal.id,
        plan_id=plan.id,
    )

    task_ids: list[str] = []
    for spec in plan_data.strategy.tasks:
        task = PlanTask(
            plan_id=plan.id,
            agent_id=spec.agent_id,
            title=spec.title,
            description=spec.description,
            priority=spec.priority,
            status="pending",
            input_json={"goal_id": str(goal.id), "business_id": str(goal.business_id)},
        )
        db.add(task)
        await db.flush()
        task_ids.append(str(task.id))
        await record_event(
            db,
            business_id=goal.business_id,
            event_type="task_created",
            actor="ai",
            detail={
                "goal_id": str(goal.id),
                "plan_id": str(plan.id),
                "task_id": str(task.id),
                "agent_id": spec.agent_id,
                "title": spec.title,
                "priority": spec.priority,
            },
            goal_id=goal.id,
            plan_id=plan.id,
            task_id=task.id,
            agent_id=spec.agent_id,
        )

    goal.strategy = plan_data.strategy.model_dump()
    await db.flush()
    return plan


async def make_decision(
    db: AsyncSession,
    *,
    business_id: uuid.UUID,
    goal_id: uuid.UUID | None,
    agent_id: str | None,
    context: dict[str, Any],
) -> DecisionSchema:
    """AI CEO: evaluate execution results and produce a next-action decision."""
    provider = get_provider()
    decision: DecisionSchema
    provider_name = provider.name

    if provider.name != "fallback":
        system = (
            "You are the AI CEO of VenturePilot. Evaluate execution results and "
            "recommend the next action. Respond ONLY with valid JSON matching the "
            "DecisionSchema. Store only concise operational rationale — never "
            "chain-of-thought."
        )
        user = (
            "Recommend the next action based on this execution context.\n"
            f"CONTEXT:\n{json.dumps(context, default=str)}\n"
        )
        try:
            result = await provider.generate_structured(DecisionSchema, system, user)
            decision = result.data
            provider_name = result.usage.provider or provider.name
        except AIFailure as exc:
            logger.warning("AI Provider %s decision failed; using deterministic fallback: %s", provider.name, exc)
            decision = _fallback_decision(context)
            provider_name = "fallback"
    else:
        decision = _fallback_decision(context)
        provider_name = "fallback"

    await record_event(
        db,
        business_id=business_id,
        event_type="decision_created",
        actor="ai",
        detail={
            "goal_id": str(goal_id) if goal_id else None,
            "agent_id": agent_id,
            "action_type": decision.action_type,
            "requires_approval": decision.requires_approval,
            "provider": provider_name,
        },
        goal_id=goal_id,
        agent_id=agent_id,
    )
    return decision


def _fallback_decision(context: dict) -> DecisionSchema:
    completed = context.get("completed_tasks", 0)
    failed = context.get("failed_tasks", 0)
    if failed:
        return DecisionSchema(
            rationale=(
                f"{failed} task(s) failed. Recommend reviewing task failures "
                "before proceeding."
            ),
            action_type="review_and_retry",
            recommended_next_action="Inspect failed tasks in the execution log.",
            expected_impact="Unblock stalled work.",
            risk="Medium.",
            requires_approval=False,
        )
    return DecisionSchema(
        rationale=(
            f"Market research completed ({completed} task(s) done). "
            "Recommend launching initial targeted outreach campaign based on research insights."
        ),
        action_type="launch_outreach_campaign",
        recommended_next_action="Approve launching outreach campaign to 20 qualified prospects.",
        expected_impact="Acquire initial qualified leads and customers.",
        risk="Medium - External customer communication.",
        requires_approval=True,
    )