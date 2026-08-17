import uuid
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_business
from app.db.session import get_db
from app.models.business import Business
from app.models.decision import Decision
from app.schemas.common import DecisionOut

router = APIRouter(prefix="/decisions", tags=["decisions"])


@router.get("")
async def list_decisions(
    goal_id: uuid.UUID | None = None,
    limit: int = 50,
    offset: int = 0,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(Decision).where(Decision.business_id == business.id)
    if goal_id:
        stmt = stmt.where(Decision.goal_id == goal_id)
    decisions = list(
        await db.scalars(
            stmt.order_by(Decision.created_at.desc()).limit(limit).offset(offset)
        )
    )
    return {
        "data": [
            DecisionOut.model_validate(d).model_dump(mode="json")
            for d in decisions
        ]
    }


@router.get("/latest")
async def latest_decision(
    goal_id: uuid.UUID | None = None,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(Decision).where(Decision.business_id == business.id)
    if goal_id:
        stmt = stmt.where(Decision.goal_id == goal_id)
    decision = await db.scalar(stmt.order_by(Decision.created_at.desc()))
    if not decision:
        return {"data": None}
    return {"data": DecisionOut.model_validate(decision).model_dump(mode="json")}