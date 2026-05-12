from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import optional_user, require_user
from app.database import get_db
from app.services.strategy_service import (
    create_strategy, fork_strategy, get_strategy, list_strategies, toggle_upvote, update_strategy,
)

router = APIRouter(prefix="/api/strategies", tags=["strategies"])


class StrategyIn(BaseModel):
    name: str
    description: str = ""
    params: dict
    is_public: bool = True


@router.get("")
def list_(sort: str = "upvotes", filter: str = "all", db: Session = Depends(get_db), user_id: int | None = Depends(optional_user)):
    return {"strategies": list_strategies(db, user_id, sort, filter)}


@router.get("/{strategy_id}")
def get_(strategy_id: int, db: Session = Depends(get_db), user_id: int | None = Depends(optional_user)):
    s = get_strategy(db, strategy_id, user_id)
    if not s:
        raise HTTPException(status_code=404, detail="Strategy not found")
    return s


@router.post("")
def create_(body: StrategyIn, db: Session = Depends(get_db), user_id: int = Depends(require_user)):
    return create_strategy(db, user_id, body.name, body.description, body.params, body.is_public)


@router.patch("/{strategy_id}")
def update_(strategy_id: int, body: StrategyIn, db: Session = Depends(get_db), user_id: int = Depends(require_user)):
    s = update_strategy(db, strategy_id, user_id, body.name, body.description, body.params, body.is_public)
    if not s:
        raise HTTPException(status_code=404, detail="Strategy not found or not yours")
    return s


@router.post("/{strategy_id}/fork")
def fork_(strategy_id: int, db: Session = Depends(get_db), user_id: int = Depends(require_user)):
    s = fork_strategy(db, strategy_id, user_id)
    if not s:
        raise HTTPException(status_code=404, detail="Strategy not found")
    return s


@router.post("/{strategy_id}/upvote")
def upvote_(strategy_id: int, db: Session = Depends(get_db), user_id: int = Depends(require_user)):
    s = toggle_upvote(db, strategy_id, user_id)
    if not s:
        raise HTTPException(status_code=404, detail="Strategy not found")
    return s
