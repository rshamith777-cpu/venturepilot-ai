from fastapi import APIRouter, Depends

from app.ai.provider import ai_status
from app.api.deps import get_current_business
from app.db.session import get_db
from app.models.business import Business
from app.schemas.common import AIStatus, AnalyticsOverview
from app.services import analytics as analytics_service

router = APIRouter(tags=["analytics"])


@router.get("/analytics/overview")
async def analytics_overview(
    business: Business = Depends(get_current_business),
    db=Depends(get_db),
) -> dict:
    overview = await analytics_service.compute_overview(db, business.id)
    return {"data": AnalyticsOverview.model_validate(overview).model_dump()}


@router.get("/ai/status")
async def ai_status_endpoint(
    business: Business = Depends(get_current_business),
) -> dict:
    status = await ai_status()
    return {"data": AIStatus(**status).model_dump()}