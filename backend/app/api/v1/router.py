from fastapi import APIRouter

from app.api.v1 import (
    agents,
    analytics,
    approvals,
    auth,
    business,
    decisions,
    events,
    goals,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(business.router)
api_router.include_router(goals.router)
api_router.include_router(agents.router)
api_router.include_router(events.router)
api_router.include_router(decisions.router)
api_router.include_router(approvals.router)
api_router.include_router(analytics.router)