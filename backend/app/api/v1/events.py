from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_business
from app.db.session import get_db
from app.models.business import Business
from app.models.event import ExecutionEvent
from app.schemas.common import EventOut

router = APIRouter(prefix="/execution-events", tags=["execution-events"])


@router.get("")
async def list_execution_events(
    type: str | None = None,
    limit: int = 100,
    offset: int = 0,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(ExecutionEvent).where(
        ExecutionEvent.business_id == business.id
    )
    if type:
        stmt = stmt.where(ExecutionEvent.type == type)
    total = len(list(await db.scalars(stmt)))
    events = list(
        await db.scalars(
            stmt.order_by(ExecutionEvent.created_at.desc()).limit(limit).offset(offset)
        )
    )
    return {
        "data": [
            EventOut.model_validate(e).model_dump(mode="json") for e in events
        ],
        "meta": {"total": total, "limit": limit, "offset": offset},
    }