import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, BigInteger, String, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, GUID, JSON_TYPE, TimestampMixin, uuid7


class Agent(Base):
    __tablename__ = "agents"

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    purpose: Mapped[str | None] = mapped_column(Text, nullable=True)
    allowed_tools: Mapped[list] = mapped_column(JSON_TYPE, default=list)
    permission_scope: Mapped[str] = mapped_column(String(80), nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="active")


class AgentRun(Base, TimestampMixin):
    __tablename__ = "agent_runs"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    goal_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("business_goals.id"), nullable=True, index=True
    )
    agent_id: Mapped[str] = mapped_column(
        String(80), ForeignKey("agents.id"), nullable=False, index=True
    )
    plan_task_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("plan_tasks.id"), nullable=True
    )
    status: Mapped[str] = mapped_column(String(20), default="running")
    input_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    output_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    prompt_tokens: Mapped[int] = mapped_column(BigInteger, default=0)
    total_tokens: Mapped[int] = mapped_column(BigInteger, default=0)
    model: Mapped[str | None] = mapped_column(String(120), nullable=True)


class AgentAction(Base, TimestampMixin):
    __tablename__ = "agent_actions"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    agent_run_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("agent_runs.id", ondelete="CASCADE"), index=True
    )
    task_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("plan_tasks.id"), nullable=True
    )
    tool_name: Mapped[str] = mapped_column(String(120), nullable=False)
    input_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    output_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    approval_required: Mapped[bool] = mapped_column(Boolean, default=False)
    approval_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("approvals.id"), nullable=True
    )
    simulated: Mapped[bool] = mapped_column(Boolean, default=False)


class ToolCall(Base, TimestampMixin):
    __tablename__ = "tool_calls"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    agent_run_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("agent_runs.id"), nullable=True, index=True
    )
    task_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("plan_tasks.id"), nullable=True, index=True
    )
    tool_name: Mapped[str] = mapped_column(String(120), nullable=False)
    permission_required: Mapped[str | None] = mapped_column(String(80), nullable=True)
    approved: Mapped[bool] = mapped_column(Boolean, default=False)
    input_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    output_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    prompt_tokens: Mapped[int] = mapped_column(BigInteger, default=0)
    total_tokens: Mapped[int] = mapped_column(BigInteger, default=0)
    model: Mapped[str | None] = mapped_column(String(120), nullable=True)
    simulated: Mapped[bool] = mapped_column(Boolean, default=False)