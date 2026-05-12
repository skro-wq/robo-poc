from datetime import datetime, timedelta

from fastapi import APIRouter, HTTPException

from app.data.registry import get_data_provider
from app.services.chart_service import build_chart_json

router = APIRouter(prefix="/api/charts", tags=["charts"])


@router.get("/{ticker}")
def get_chart(ticker: str, breakout_date: str | None = None, days: int = 180):
    provider = get_data_provider()
    end = datetime.now().strftime("%Y-%m-%d")
    start = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
    df = provider.fetch_ohlcv(ticker, start, end)
    if df is None or df.empty:
        raise HTTPException(status_code=404, detail=f"No data for {ticker}")
    df.columns = [c.lower() for c in df.columns]
    # Normalize column names from Korean to English
    rename_map = {"시가": "open", "고가": "high", "저가": "low", "종가": "close", "거래량": "volume"}
    df = df.rename(columns=rename_map)
    chart_json = build_chart_json(df, ticker, ticker, breakout_date)
    return {"chart": chart_json}
