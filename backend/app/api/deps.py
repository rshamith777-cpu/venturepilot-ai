import uuid

from fastapi import Depends, HTTPException, Request
from jose import JWTError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import decode_token
from app.db.session import get_db
from app.models.business import Business, UserBusiness
from app.models.user import User


async def get_current_user(
    request: Request, db: AsyncSession = Depends(get_db)
) -> User:
    auth = request.headers.get("Authorization", "")
    token = None
    if auth.lower().startswith("bearer "):
        token = auth[7:].strip()
    if not token:
        # Fall back to HttpOnly cookie (per API spec).
        token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="not authenticated")
    try:
        payload = decode_token(token, expected_type="access")
        user_id = uuid.UUID(str(payload["sub"]))
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="invalid or expired token")
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="user not found")
    return user


async def get_current_business(
    request: Request,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Resolve the user's default business. For the vertical slice, each user
    owns exactly one business (MVP constraint)."""
    memberships = list(
        await db.scalars(
            select(UserBusiness)
            .where(UserBusiness.user_id == user.id)
            .order_by(UserBusiness.created_at)
        )
    )
    if not memberships:
        raise HTTPException(status_code=404, detail="no business found")
    business = await db.get(Business, memberships[0].business_id)
    if not business:
        raise HTTPException(status_code=404, detail="business not found")
    return business