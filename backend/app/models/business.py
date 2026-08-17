import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, GUID, TimestampMixin, now_utc, uuid7

if TYPE_CHECKING:
    from app.models.goal import BusinessGoal
    from app.models.user import User


class Business(Base, TimestampMixin):
    __tablename__ = "businesses"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID, primary_key=True, default=uuid7
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    industry: Mapped[str | None] = mapped_column(String(120), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    target_customer: Mapped[str | None] = mapped_column(Text, nullable=True)
    location: Mapped[str | None] = mapped_column(String(255), nullable=True)
    business_stage: Mapped[str | None] = mapped_column(String(60), nullable=True)
    primary_goal: Mapped[str | None] = mapped_column(Text, nullable=True)
    website: Mapped[str | None] = mapped_column(String(500), nullable=True)
    revenue_range: Mapped[str | None] = mapped_column(String(120), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="INR")
    demo_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    ai_automation_rate: Mapped[float] = mapped_column(Numeric(5, 4), default=0)

    @property
    def id_str(self) -> str:
        return str(self.id)


class UserBusiness(Base, TimestampMixin):
    __tablename__ = "user_businesses"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("businesses.id", ondelete="CASCADE"),
        primary_key=True,
    )
    role: Mapped[str] = mapped_column(String(20), default="owner")

    user: Mapped["User"] = relationship(back_populates="businesses")