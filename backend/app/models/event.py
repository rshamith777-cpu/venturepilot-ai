import uuid

from sqlalchemy import Boolean, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, GUID, JSON_TYPE, TimestampMixin, uuid7


class ExecutionEvent(Base, TimestampMixin):
    __tablename__ = "execution_events"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    goal_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("business_goals.id"), nullable=True
    )
    plan_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("goal_plans.id"), nullable=True
    )
    task_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("plan_tasks.id"), nullable=True
    )
    agent_id: Mapped[str | None] = mapped_column(String(80), nullable=True)
    agent_run_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("agent_runs.id"), nullable=True
    )
    approval_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("approvals.id"), nullable=True
    )
    type: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    actor: Mapped[str | None] = mapped_column(String(30), nullable=True)
    status: Mapped[str | None] = mapped_column(String(20), nullable=True)
    detail: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    simulated: Mapped[bool] = mapped_column(Boolean, default=False)
    request_id: Mapped[str | None] = mapped_column(String(120), nullable=True)