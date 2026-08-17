import uuid
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_business, get_current_user
from app.db.session import AsyncSessionLocal, get_db
from app.models.business import Business
from app.models.goal import BusinessGoal, GoalPlan, PlanTask
from app.models.user import User
from app.schemas.goal import (
    GoalCreate,
    GoalDetailOut,
    GoalExecuteResponse,
    GoalOut,
    PlanOut,
    TaskOut,
)
from app.services import analytics as analytics_service
from app.services import execution
from app.services.events import record_event

router = APIRouter(prefix="/goals", tags=["goals"])


@router.post("", status_code=201)
async def create_goal(
    body: GoalCreate,
    business: Business = Depends(get_current_business),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    data = body.model_dump()
    goal = BusinessGoal(business_id=business.id, created_by=user.id, **data)
    db.add(goal)
    await db.flush()
    await record_event(
        db,
        business_id=business.id,
        event_type="goal_created",
        actor="human",
        detail={
            "goal_id": str(goal.id),
            "title": goal.title,
            "target_metric": goal.target_metric,
            "target_value": float(goal.target_value or 0),
        },
        goal_id=goal.id,
        simulated=business.demo_mode,
    )
    await db.commit()
    return {"data": GoalOut.model_validate(goal).model_dump()}


@router.get("")
async def list_goals(
    status: str | None = None,
    limit: int = 50,
    offset: int = 0,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(BusinessGoal).where(BusinessGoal.business_id == business.id)
    if status:
        stmt = stmt.where(BusinessGoal.status == status)
    total = len(list(await db.scalars(stmt)))
    stmt = stmt.order_by(BusinessGoal.created_at.desc()).limit(limit).offset(offset)
    goals = list(await db.scalars(stmt))
    return {
        "data": [GoalOut.model_validate(g).model_dump() for g in goals],
        "meta": {"total": total, "limit": limit, "offset": offset},
    }


@router.get("/{goal_id}")
async def get_goal(
    goal_id: uuid.UUID,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    goal = await db.scalar(
        select(BusinessGoal).where(
            BusinessGoal.id == goal_id,
            BusinessGoal.business_id == business.id,
        )
    )
    if not goal:
        raise HTTPException(status_code=404, detail="goal not found")
    plan = await db.scalar(select(GoalPlan).where(GoalPlan.goal_id == goal.id))
    tasks = (
        list(
            await db.scalars(
                select(PlanTask).where(PlanTask.plan_id == plan.id)
            )
        )
        if plan
        else []
    )
    plan_out = None
    if plan:
        plan_out = PlanOut(
            id=plan.id,
            goal_id=plan.goal_id,
            strategy=plan.strategy,
            tasks_json=plan.tasks_json,
            status=plan.status,
            created_at=plan.created_at,
            tasks=[TaskOut.model_validate(t) for t in tasks],
        )
    return {
        "data": GoalDetailOut(
            goal=GoalOut.model_validate(goal), plan=plan_out
        ).model_dump()
    }


@router.post("/{goal_id}/plan")
async def plan_goal(
    goal_id: uuid.UUID,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    try:
        from app.services.ceo import interpret_and_plan

        plan = await interpret_and_plan(db, goal_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    await db.commit()
    return {"data": {"plan_id": str(plan.id), "status": "active"}}


@router.post("/{goal_id}/execute", status_code=202)
async def execute_goal(
    goal_id: uuid.UUID,
    background: BackgroundTasks,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    goal = await db.scalar(
        select(BusinessGoal).where(
            BusinessGoal.id == goal_id, BusinessGoal.business_id == business.id
        )
    )
    if not goal:
        raise HTTPException(status_code=404, detail="goal not found")

    await record_event(
        db,
        business_id=business.id,
        event_type="goal_execution_started",
        actor="human",
        detail={"goal_id": str(goal_id)},
        goal_id=goal_id,
    )
    await db.commit()

    # Run synchronously via background task to keep the demo loop simple and
    # deterministic; result status is recorded once complete.
    db_session = AsyncSessionLocal()
    try:
        await execution.execute_goal(db_session, goal_id)
        await analytics_service.refresh_automation_rate(db_session, business.id)
        await db_session.commit()
    finally:
        await db_session.close()

    await db.commit()
    return {"data": GoalExecuteResponse(status="executed").model_dump()}