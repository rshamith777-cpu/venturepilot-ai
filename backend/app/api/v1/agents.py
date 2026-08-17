from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_business
from app.db.session import get_db
from app.models.agent import Agent, AgentRun
from app.models.business import Business
from app.schemas.common import AgentOut, AgentRunOut

router = APIRouter(tags=["agents"])


@router.get("/agents")
async def list_agents(
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    agents = list(await db.scalars(select(Agent).order_by(Agent.id)))
    result = []
    for agent in agents:
        last_run = await db.scalar(
            select(func.max(AgentRun.started_at)).where(
                AgentRun.agent_id == agent.id,
                AgentRun.business_id == business.id,
            )
        )
        result.append(
            AgentOut(
                id=agent.id,
                name=agent.name,
                purpose=agent.purpose,
                allowed_tools=agent.allowed_tools,
                permission_scope=agent.permission_scope,
                status=agent.status,
                last_run_at=last_run,
            ).model_dump()
        )
    return {"data": result}


@router.get("/agent-runs")
async def list_agent_runs(
    agent_id: str | None = None,
    status: str | None = None,
    limit: int = 50,
    offset: int = 0,
    business: Business = Depends(get_current_business),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(AgentRun).where(AgentRun.business_id == business.id)
    if agent_id:
        stmt = stmt.where(AgentRun.agent_id == agent_id)
    if status:
        stmt = stmt.where(AgentRun.status == status)
    runs = list(
        await db.scalars(
            stmt.order_by(AgentRun.created_at.desc()).limit(limit).offset(offset)
        )
    )
    return {
        "data": [
            AgentRunOut.model_validate(r).model_dump(mode="json") for r in runs
        ]
    }