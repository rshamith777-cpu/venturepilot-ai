import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.config import settings

logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("venturepilot")


@asynccontextmanager
async def lifespan(app: FastAPI):
    import app.models  # Register all models with Base.metadata
    from app.ai.provider import get_provider
    from app.db.base import Base
    from app.db.session import engine
    from app.agents.registry import AGENT_SEEDS
    from app.models.agent import Agent
    from sqlalchemy.ext.asyncio import AsyncSession
    from sqlalchemy.orm import sessionmaker
    from sqlalchemy import select

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with async_session() as session:
        for seed in AGENT_SEEDS:
            existing = await session.get(Agent, seed["id"])
            if not existing:
                session.add(Agent(**seed))
        await session.commit()

    provider = get_provider()
    logger.info("AI provider: %s", provider.name)
    yield


app = FastAPI(
    title="VenturePilot AI",
    version="0.1.0",
    description="The AI Workforce for Small Businesses",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_ORIGIN,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    import uuid

    request_id = request.headers.get("X-Request-ID") or f"req_{uuid.uuid4().hex[:12]}"
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "venturepilot-backend"}


@app.get("/api/v1/health")
async def health_v1() -> dict:
    return {"status": "ok", "service": "venturepilot-backend", "version": "0.1.0"}





app.include_router(api_router, prefix=settings.API_V1_PREFIX)