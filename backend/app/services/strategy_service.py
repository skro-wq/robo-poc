import json

from sqlalchemy.orm import Session

from app.models.strategy import Strategy, StrategyVote

PRESETS = [
    {"name": "Aggressive Breakout", "description": "High-momentum KOSPI breakout with strong volume surge.", "params": {"type": "breakout", "market": "KOSPI", "lookback": 20, "vol_multiplier": 2.5, "max_drawdown_pct": 8, "breakout_window": 10, "sector_bias": "any", "min_price": 0}},
    {"name": "Conservative Pullback", "description": "Re-entry after confirmed breakout, tight drawdown limit.", "params": {"type": "pullback", "market": "KOSPI", "lookback": 30, "vol_multiplier": 1.8, "max_drawdown_pct": 6, "breakout_window": 10, "sector_bias": "any", "min_price": 0}},
    {"name": "AI / Semiconductor Momentum", "description": "Bias towards semiconductor stocks with high volume breakouts.", "params": {"type": "both", "market": "KOSPI", "lookback": 15, "vol_multiplier": 3.0, "max_drawdown_pct": 8, "breakout_window": 10, "sector_bias": "semiconductor", "min_price": 0}},
    {"name": "KOSDAQ Growth", "description": "Short lookback breakout screen on KOSDAQ small-caps.", "params": {"type": "breakout", "market": "KOSDAQ", "lookback": 10, "vol_multiplier": 2.0, "max_drawdown_pct": 10, "breakout_window": 8, "sector_bias": "any", "min_price": 0}},
    {"name": "Safe Long-Term", "description": "Long lookback with strict drawdown for capital preservation.", "params": {"type": "breakout", "market": "KOSPI", "lookback": 60, "vol_multiplier": 2.0, "max_drawdown_pct": 5, "breakout_window": 15, "sector_bias": "any", "min_price": 5000}},
]


def seed_presets(db: Session) -> None:
    existing = db.query(Strategy).filter(Strategy.is_preset == True).count()  # noqa: E712
    if existing >= len(PRESETS):
        return
    for p in PRESETS:
        if not db.query(Strategy).filter(Strategy.name == p["name"], Strategy.is_preset == True).first():  # noqa: E712
            db.add(Strategy(name=p["name"], description=p["description"], params=json.dumps(p["params"]), is_preset=True, is_public=True))
    db.commit()


def list_strategies(db: Session, user_id: int | None, sort: str = "upvotes", filter_: str = "all") -> list[dict]:
    query = db.query(Strategy)
    if filter_ == "preset":
        query = query.filter(Strategy.is_preset == True)  # noqa: E712
    elif filter_ == "community":
        query = query.filter(Strategy.is_preset == False, Strategy.is_public == True)  # noqa: E712
    elif filter_ == "mine" and user_id:
        query = query.filter(Strategy.user_id == user_id)
    else:
        if user_id:
            from sqlalchemy import or_
            query = query.filter(or_(Strategy.is_public == True, Strategy.user_id == user_id))  # noqa: E712
        else:
            query = query.filter(Strategy.is_public == True)  # noqa: E712
    if sort == "date":
        query = query.order_by(Strategy.created_at.desc())
    else:
        query = query.order_by(Strategy.upvotes.desc())
    strategies = query.limit(100).all()

    voted_ids: set[int] = set()
    if user_id:
        votes = db.query(StrategyVote.strategy_id).filter(StrategyVote.user_id == user_id).all()
        voted_ids = {v[0] for v in votes}

    return [_to_dict(s, user_id, voted_ids) for s in strategies]


def get_strategy(db: Session, strategy_id: int, user_id: int | None = None) -> dict | None:
    s = db.query(Strategy).filter(Strategy.id == strategy_id).first()
    if not s:
        return None
    voted_ids: set[int] = set()
    if user_id:
        votes = db.query(StrategyVote.strategy_id).filter(StrategyVote.user_id == user_id).all()
        voted_ids = {v[0] for v in votes}
    return _to_dict(s, user_id, voted_ids)


def create_strategy(db: Session, user_id: int, name: str, description: str, params: dict, is_public: bool = True) -> dict:
    s = Strategy(user_id=user_id, name=name, description=description, params=json.dumps(params), is_public=is_public)
    db.add(s)
    db.commit()
    db.refresh(s)
    return _to_dict(s, user_id, set())


def update_strategy(db: Session, strategy_id: int, user_id: int, name: str, description: str, params: dict, is_public: bool) -> dict | None:
    s = db.query(Strategy).filter(Strategy.id == strategy_id, Strategy.user_id == user_id, Strategy.is_preset == False).first()  # noqa: E712
    if not s:
        return None
    s.name = name
    s.description = description
    s.params = json.dumps(params)
    s.is_public = is_public
    db.commit()
    db.refresh(s)
    return _to_dict(s, user_id, set())


def fork_strategy(db: Session, strategy_id: int, user_id: int) -> dict | None:
    source = db.query(Strategy).filter(Strategy.id == strategy_id).first()
    if not source:
        return None
    forked = Strategy(
        user_id=user_id,
        name=f"{source.name} (fork)",
        description=source.description,
        params=source.params,
        is_preset=False,
        is_public=False,
        forked_from_id=source.id,
    )
    db.add(forked)
    db.commit()
    db.refresh(forked)
    return _to_dict(forked, user_id, set())


def toggle_upvote(db: Session, strategy_id: int, user_id: int) -> dict | None:
    s = db.query(Strategy).filter(Strategy.id == strategy_id).first()
    if not s:
        return None
    existing = db.query(StrategyVote).filter(StrategyVote.strategy_id == strategy_id, StrategyVote.user_id == user_id).first()
    if existing:
        db.delete(existing)
        s.upvotes = max(0, s.upvotes - 1)
    else:
        db.add(StrategyVote(strategy_id=strategy_id, user_id=user_id))
        s.upvotes += 1
    db.commit()
    db.refresh(s)
    voted_ids = {strategy_id} if not existing else set()
    return _to_dict(s, user_id, voted_ids)


def _to_dict(s: Strategy, user_id: int | None, voted_ids: set[int]) -> dict:
    return {
        "id": s.id,
        "name": s.name,
        "description": s.description,
        "params": json.loads(s.params),
        "is_preset": s.is_preset,
        "is_public": s.is_public,
        "upvotes": s.upvotes,
        "forked_from_id": s.forked_from_id,
        "author_name": s.author.name if s.author else "System",
        "is_mine": s.user_id == user_id,
        "has_voted": s.id in voted_ids,
        "created_at": s.created_at.isoformat(),
    }
