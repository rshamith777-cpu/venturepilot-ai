import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_business, get_current_user
from app.db.session import get_db
from app.models.business import Business
from app.models.decision import Approval, Decision
from app.models.user import User
from app.schemas.common import ApprovalOut
from app.services.events import record_event
from app.schemas.common import DecisionOut

router = APIRouter(prefix="/approvals", tags=["approvals"])


@router.get("")
async def list_approvals(
    status: str | None = None,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(Approval).where(Approval.business_id == business.id)
    if status:
        stmt = stmt.where(Approval.status == status)
    approvals = list(
        await db.scalars(stmt.order_by(Approval.requested_at.desc()))
    )
    return {
        "data": [
            ApprovalOut.model_validate(a).model_dump(mode="json")
            for a in approvals
        ]
    }


@router.get("/{approval_id}")
async def get_approval(
    approval_id: uuid.UUID,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    approval = await db.scalar(
        select(Approval).where(
            Approval.id == approval_id,
            Approval.business_id == business.id,
        )
    )
    if not approval:
        raise HTTPException(status_code=404, detail="approval not found")
    return {"data": ApprovalOut.model_validate(approval).model_dump(mode="json")}


async def _review(
    approval_id: uuid.UUID,
    new_status: str,
    review_note: str | None,
    business: Business,
    user: User,
    db: AsyncSession,
    event_type: str,
) -> Approval:
    approval = await db.scalar(
        select(Approval).where(
            Approval.id == approval_id,
            Approval.business_id == business.id,
        )
    )
    if not approval:
        raise HTTPException(status_code=404, detail="approval not found")
    if approval.status != "pending":
        raise HTTPException(
            status_code=409, detail=f"approval already {approval.status}"
        )
    approval.status = new_status
    approval.reviewed_by = user.id
    approval.reviewed_at = datetime.now(timezone.utc)
    approval.review_note = review_note
    await record_event(
        db,
        business_id=business.id,
        event_type=event_type,
        actor="human",
        detail={
            "approval_id": str(approval.id),
            "action": approval.action,
            "review_note": review_note,
        },
        goal_id=approval.goal_id,
        approval_id=approval.id,
        simulated=business.demo_mode,
    )
    await db.commit()
    await db.refresh(approval)
    return approval


@router.post("/{approval_id}/approve")
async def approve_approval(
    approval_id: uuid.UUID,
    body: dict | None = None,
    business: Business = Depends(get_current_business),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    note = (body or {}).get("review_note")
    approval = await _review(
        approval_id,
        "approved",
        note,
        business,
        user,
        db,
        "approval_approved",
    )
    return {"data": ApprovalOut.model_validate(approval).model_dump(mode="json")}


@router.post("/{approval_id}/reject")
async def reject_approval(
    approval_id: uuid.UUID,
    body: dict | None = None,
    business: Business = Depends(get_current_business),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    note = (body or {}).get("review_note")
    approval = await _review(
        approval_id,
        "rejected",
        note,
        business,
        user,
        db,
        "approval_rejected",
    )
    return {"data": ApprovalOut.model_validate(approval).model_dump(mode="json")}