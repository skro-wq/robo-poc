from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Strategy(Base):
    __tablename__ = "strategies"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("users.id"))
    name: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    params: Mapped[str] = mapped_column(Text, nullable=False)  # JSON
    is_preset: Mapped[bool] = mapped_column(Boolean, default=False)
    is_public: Mapped[bool] = mapped_column(Boolean, default=True)
    upvotes: Mapped[int] = mapped_column(Integer, default=0)
    forked_from_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("strategies.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    author: Mapped["User | None"] = relationship("User", back_populates="strategies")  # noqa: F821
    votes: Mapped[list["StrategyVote"]] = relationship("StrategyVote", back_populates="strategy", cascade="all, delete-orphan")


class StrategyVote(Base):
    __tablename__ = "strategy_votes"
    __table_args__ = (UniqueConstraint("user_id", "strategy_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    strategy_id: Mapped[int] = mapped_column(Integer, ForeignKey("strategies.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship("User", back_populates="votes")  # noqa: F821
    strategy: Mapped["Strategy"] = relationship("Strategy", back_populates="votes")
