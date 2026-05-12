from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import optional_user
from app.database import get_db
from app.data.registry import get_data_provider
from app.services.portfolio_service import append_trade, compute_holdings, get_performance_history

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


class TradeIn(BaseModel):
    ticker: str
    name: str
    type: str
    quantity: float
    price: float
    signal: str
    memo: str = ""
    trade_date: date | None = None


@router.get("")
def get_portfolio(db: Session = Depends(get_db), user_id: int | None = Depends(optional_user)):
    holdings = compute_holdings(db, user_id)
    if holdings:
        provider = get_data_provider()
        yf_tickers = [h["ticker"] for h in holdings if h["ticker"]]
        prices = provider.get_current_prices(yf_tickers)
        for h in holdings:
            price = prices.get(h["ticker"])
            if price and h["avg_cost"]:
                h["current_price"] = price
                h["pnl_pct"] = round((price / h["avg_cost"] - 1) * 100, 2)
                h["pnl_krw"] = round((price - h["avg_cost"]) * h["quantity"], 0)
    return {"holdings": holdings}


@router.post("/trades")
def record_trade(trade: TradeIn, db: Session = Depends(get_db), user_id: int | None = Depends(optional_user)):
    t = append_trade(
        db=db, ticker=trade.ticker, name=trade.name, trade_type=trade.type,
        quantity=trade.quantity, price=trade.price, signal=trade.signal,
        memo=trade.memo, trade_date=trade.trade_date, user_id=user_id,
    )
    return {"id": t.id, "message": "Trade recorded"}


@router.get("/performance")
def get_performance(days: int = 90, db: Session = Depends(get_db), user_id: int | None = Depends(optional_user)):
    return {"history": get_performance_history(db, user_id, days)}
