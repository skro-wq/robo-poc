"""Portfolio state management. Ported from hts_screener/portfolio_loader.py."""
from datetime import date

import pandas as pd
from sqlalchemy.orm import Session

from app.models.trade import PerformanceSnapshot, Trade


def compute_holdings(db: Session, user_id: int | None = None) -> list[dict]:
    query = db.query(Trade)
    if user_id:
        query = query.filter(Trade.user_id == user_id)
    trades = query.order_by(Trade.date).all()
    holdings: dict[str, dict] = {}
    for t in trades:
        key = t.ticker
        if t.type in ("매수", "초기보유"):
            if key not in holdings:
                holdings[key] = {"ticker": key, "name": t.name, "quantity": 0, "total_cost": 0}
            holdings[key]["quantity"] += t.quantity
            holdings[key]["total_cost"] += t.quantity * t.price
        elif t.type in ("매도", "손절"):
            if key in holdings:
                avg = holdings[key]["total_cost"] / holdings[key]["quantity"] if holdings[key]["quantity"] else 0
                holdings[key]["quantity"] -= t.quantity
                holdings[key]["total_cost"] -= avg * t.quantity
                if holdings[key]["quantity"] <= 0:
                    del holdings[key]
    result = []
    for key, h in holdings.items():
        if h["quantity"] > 0:
            avg_cost = h["total_cost"] / h["quantity"]
            result.append({
                "ticker": h["ticker"],
                "name": h["name"],
                "quantity": h["quantity"],
                "avg_cost": round(avg_cost, 0),
                "current_price": None,
                "pnl_pct": None,
            })
    return result


def append_trade(db: Session, ticker: str, name: str, trade_type: str,
                 quantity: float, price: float, signal: str,
                 memo: str = "", trade_date: date | None = None, user_id: int | None = None) -> Trade:
    trade = Trade(
        user_id=user_id,
        date=trade_date or date.today(),
        ticker=ticker,
        name=name,
        type=trade_type,
        quantity=quantity,
        price=price,
        signal=signal,
        memo=memo,
    )
    db.add(trade)
    db.commit()
    db.refresh(trade)
    return trade


def get_performance_history(db: Session, user_id: int | None = None, days: int = 90) -> list[dict]:
    query = db.query(PerformanceSnapshot)
    if user_id:
        query = query.filter(PerformanceSnapshot.user_id == user_id)
    snapshots = query.order_by(PerformanceSnapshot.date.desc()).limit(days).all()
    return [{"date": str(s.date), "total_value": s.total_value, "pnl_pct": s.pnl_pct} for s in reversed(snapshots)]
