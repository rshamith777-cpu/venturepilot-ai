import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.event import ExecutionEvent


async def record_event(
    db: AsyncSession,
    *,
    business_id: uuid.UUID,
    event_type: str,
    actor: str = "system",
    status: str = "ok",
    detail: dict[str, Any] | None = None,
    goal_id: uuid.UUID | None = None,
    plan_id: uuid.UUID | None = None,
    task_id: uuid.UUID | None = None,
    agent_id: str | None = None,
    agent_run_id: uuid.UUID | None = None,
    approval_id: uuid.UUID | None = None,
    simulated: bool | None = None,
    request_id: str | None = None,
) -> ExecutionEvent:
    """Persist an append-only execution event. `simulated` defaults to the
    business's demo_mode; callers may override."""
    if simulated is None:
        from app.models.business import Business

        biz = await db.get(Business, business_id)
        simulated = bool(biz.demo_mode) if biz else False

    event = ExecutionEvent(
        business_id=business_id,
        goal_id=goal_id,
        plan_id=plan_id,
        task_id=task_id,
        agent_id=agent_id,
        agent_run_id=agent_run_id,
        approval_id=approval_id,
        type=event_type,
        actor=actor,
        status=status,
        detail=detail or {},
        simulated=simulated,
        request_id=request_id,
    )
    db.add(event)
    await db.flush()
    return event