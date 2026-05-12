from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String, nullable=False)
    avatar_url: Mapped[str | None] = mapped_column(String)
    hashed_password: Mapped[str | None] = mapped_column(String)
    active_strategy_id: Mapped[int | None] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    trades: Mapped[list["Trade"]] = relationship("Trade", back_populates="user")  # noqa: F821
    strategies: Mapped[list["Strategy"]] = relationship("Strategy", back_populates="author")  # noqa: F821
    votes: Mapped[list["StrategyVote"]] = relationship("StrategyVote", back_populates="user")  # noqa: F821
