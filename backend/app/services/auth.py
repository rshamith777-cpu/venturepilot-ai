import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password, verify_password
from app.models.business import Business, UserBusiness
from app.models.refresh_token import RefreshToken
from app.models.user import User


class AuthError(Exception):
    def __init__(self, message: str, status_code: int = 401):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def hash_refresh_token(token: str) -> str:
    import hashlib

    return hashlib.sha256(token.encode("utf-8")).hexdigest()


async def register_user(
    db: AsyncSession, email: str, password: str, full_name: str
) -> User:
    existing = await db.scalar(select(User).where(User.email == email.lower()))
    if existing:
        raise AuthError("email already registered", status_code=409)
    user = User(
        email=email.lower(), hashed_pw=hash_password(password), full_name=full_name
    )
    db.add(user)
    await db.flush()
    return user


async def authenticate_user(db: AsyncSession, email: str, password: str) -> User:
    user = await db.scalar(select(User).where(User.email == email.lower()))
    if not user or not verify_password(password, user.hashed_pw):
        raise AuthError("invalid credentials")
    return user


async def get_or_create_business_for_user(
    db: AsyncSession, user_id: uuid.UUID, business_id: uuid.UUID
) -> Business:
    ub = await db.scalar(
        select(UserBusiness).where(
            UserBusiness.user_id == user_id,
            UserBusiness.business_id == business_id,
        )
    )
    if not ub:
        raise AuthError("user is not a member of this business", status_code=403)
    biz = await db.get(Business, business_id)
    if not biz:
        raise AuthError("business not found", status_code=404)
    return biz


async def create_business(db: AsyncSession, user_id: uuid.UUID, data: dict) -> Business:
    biz = Business(**data)
    db.add(biz)
    await db.flush()
    membership = UserBusiness(user_id=user_id, business_id=biz.id, role="owner")
    db.add(membership)
    await db.flush()
    return biz


async def store_refresh_token(db: AsyncSession, user_id: uuid.UUID, token: str) -> None:
    existing = await db.scalar(
        select(RefreshToken).where(RefreshToken.user_id == user_id)
    )
    if existing:
        await db.delete(existing)
        await db.flush()
    expires = datetime.now(timezone.utc) + timedelta(days=30)
    db.add(
        RefreshToken(
            user_id=user_id,
            token_hash=hash_refresh_token(token),
            expires_at=expires,
        )
    )
    await db.flush()


async def validate_refresh_token(db: AsyncSession, token: str) -> uuid.UUID | None:
    record = await db.scalar(
        select(RefreshToken).where(
            RefreshToken.token_hash == hash_refresh_token(token)
        )
    )
    if not record or record.revoked:
        return None
    if record.expires_at < datetime.now(timezone.utc):
        return None
    return record.user_id


async def rotate_refresh_token(
    db: AsyncSession, old_token: str, new_token: str, user_id: uuid.UUID
) -> None:
    record = await db.scalar(
        select(RefreshToken).where(
            RefreshToken.token_hash == hash_refresh_token(old_token)
        )
    )
    if record:
        record.revoked = True
    await store_refresh_token(db, user_id, new_token)