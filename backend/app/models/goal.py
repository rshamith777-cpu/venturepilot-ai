import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, GUID, JSON_TYPE, TimestampMixin, uuid7


class BusinessGoal(Base, TimestampMixin):
    __tablename__ = "business_goals"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    target_metric: Mapped[str] = mapped_column(String(120), nullable=False)
    target_value: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    timeframe: Mapped[str | None] = mapped_column(String(60), nullable=True)
    deadline: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    priority: Mapped[str] = mapped_column(String(20), default="medium")
    status: Mapped[str] = mapped_column(
        String(20), default="active", index=True
    )
    strategy: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    progress_value: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    progress_pct: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    created_by: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("users.id"), nullable=True
    )

    plan: Mapped["GoalPlan | None"] = relationship(
        "GoalPlan", back_populates="goal", uselist=False
    )


class GoalPlan(Base, TimestampMixin):
    __tablename__ = "goal_plans"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    goal_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("business_goals.id", ondelete="CASCADE"), index=True
    )
    strategy: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    tasks_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="active")

    goal: Mapped["BusinessGoal"] = relationship(back_populates="plan")
    tasks: Mapped[list["PlanTask"]] = relationship(
        "PlanTask", back_populates="plan", lazy="selectin"
    )


class PlanTask(Base, TimestampMixin):
    __tablename__ = "plan_tasks"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    plan_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("goal_plans.id", ondelete="CASCADE"), index=True
    )
    agent_id: Mapped[str] = mapped_column(String(80), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    priority: Mapped[int] = mapped_column(default=1)
    status: Mapped[str] = mapped_column(String(30), default="pending", index=True)
    input_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    output_json: Mapped[dict | None] = mapped_column(JSON_TYPE, nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    approval_id: Mapped[uuid.UUID | None] = mapped_column(
        GUID, ForeignKey("approvals.id"), nullable=True
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    plan: Mapped["GoalPlan"] = relationship(back_populates="tasks")