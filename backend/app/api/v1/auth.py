from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    create_refresh_token,
)
from app.db.session import get_db
from app.models.business import Business, UserBusiness
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    BusinessBrief,
    LoginRequest,
    MeResponse,
    RefreshRequest,
    RegisterRequest,
    TokenPair,
    UserOut,
)
from app.services import auth as auth_service
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


async def _token_pair(user: User, db: AsyncSession, request: Request) -> TokenPair:
    access = create_access_token(str(user.id))
    refresh = create_refresh_token(str(user.id))
    await auth_service.store_refresh_token(db, user.id, refresh)
    await db.commit()
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/register", status_code=201)
async def register(
    body: RegisterRequest, request: Request, db: AsyncSession = Depends(get_db)
) -> dict:
    try:
        user = await auth_service.register_user(
            db, body.email, body.password, body.full_name
        )
    except auth_service.AuthError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)
    tokens = await _token_pair(user, db, request)
    await db.commit()
    return {
        "data": {
            "user": UserOut.model_validate(user).model_dump(),
            "access_token": tokens.access_token,
            "refresh_token": tokens.refresh_token,
        }
    }


@router.post("/login")
async def login(
    body: LoginRequest, request: Request, db: AsyncSession = Depends(get_db)
) -> dict:
    try:
        user = await auth_service.authenticate_user(db, body.email, body.password)
    except auth_service.AuthError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)
    tokens = await _token_pair(user, db, request)
    await db.commit()
    return {
        "data": {
            "user": UserOut.model_validate(user).model_dump(),
            "access_token": tokens.access_token,
            "refresh_token": tokens.refresh_token,
        }
    }


@router.post("/refresh")
async def refresh(
    body: RefreshRequest, db: AsyncSession = Depends(get_db)
) -> dict:
    user_id = await auth_service.validate_refresh_token(db, body.refresh_token)
    if user_id is None:
        raise HTTPException(status_code=401, detail="invalid or expired refresh token")
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="user not found")
    new_access = create_access_token(str(user.id))
    new_refresh = create_refresh_token(str(user.id))
    await auth_service.rotate_refresh_token(
        db, body.refresh_token, new_refresh, user.id
    )
    await db.commit()
    return {
        "data": {
            "access_token": new_access,
            "refresh_token": new_refresh,
        }
    }


@router.get("/me")
async def me(
    user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)
) -> dict:
    memberships = list(
        await db.scalars(
            select(UserBusiness).where(UserBusiness.user_id == user.id)
        )
    )
    businesses: list[BusinessBrief] = []
    for m in memberships:
        biz = await db.get(Business, m.business_id)
        if biz:
            businesses.append(
                BusinessBrief(
                    id=biz.id, name=biz.name, demo_mode=biz.demo_mode, role=m.role
                )
            )
    return {
        "data": MeResponse(
            user=UserOut.model_validate(user), businesses=businesses
        ).model_dump()
    }