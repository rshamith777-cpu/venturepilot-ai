from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_business, get_current_user
from app.db.session import get_db
from app.models.business import Business
from app.models.user import User
from app.schemas.business import (
    BusinessCreate,
    BusinessCreated,
    BusinessOut,
    BusinessUpdate,
)
from app.services import auth as auth_service
from app.services.analytics import record_analytics_event
from app.services.events import record_event

router = APIRouter(prefix="/business", tags=["business"])


@router.post("", status_code=201)
async def create_business(
    body: BusinessCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    data = body.model_dump()
    demo_mode = data.pop("demo_mode", False)
    biz = await auth_service.create_business(
        db, user.id, {**data, "demo_mode": demo_mode}
    )
    await record_event(
        db,
        business_id=biz.id,
        event_type="business_created",
        actor="human",
        detail={"business_id": str(biz.id), "name": biz.name},
        simulated=demo_mode,
    )
    await record_analytics_event(
        db,
        business_id=biz.id,
        event_type="business_created",
        metric_key=None,
        value_json={"name": biz.name, "demo_mode": demo_mode},
    )
    await db.commit()
    return {
        "data": BusinessCreated(
            id=biz.id, name=biz.name, demo_mode=demo_mode
        ).model_dump()
    }


@router.get("")
async def get_business(
    business: Business = Depends(get_current_business),
) -> dict:
    return {"data": BusinessOut.model_validate(business).model_dump()}


@router.patch("")
async def update_business(
    body: BusinessUpdate,
    business: Business = Depends(get_current_business),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(business, field, value)
    await db.commit()
    await db.refresh(business)
    return {"data": BusinessOut.model_validate(business).model_dump()}