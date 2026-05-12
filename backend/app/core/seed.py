"""Seeds DB from existing CSV files and preset strategies on first startup."""
import csv
import os
from datetime import date

from sqlalchemy.orm import Session

from app.services.strategy_service import seed_presets


def seed_from_csv(db: Session, csv_path: str) -> None:
    from app.models.trade import Trade
    if db.query(Trade).count() > 0:
        return
    if not os.path.exists(csv_path):
        return
    with open(csv_path, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            try:
                db.add(Trade(
                    date=date.fromisoformat(row.get("날짜", row.get("date", str(date.today())))),
                    ticker=row.get("티커", row.get("ticker", "")),
                    name=row.get("종목명", row.get("name", "")),
                    type=row.get("구분", row.get("type", "매수")),
                    quantity=float(row.get("수량", row.get("quantity", 0))),
                    price=float(row.get("단가", row.get("price", 0))),
                    signal=row.get("신호", row.get("signal", "수동")),
                    memo=row.get("메모", row.get("memo", "")),
                ))
            except Exception:
                continue
    db.commit()


def run_seed(db: Session) -> None:
    seed_presets(db)
    csv_path = os.environ.get("SEED_CSV", "/data/trading_log.csv")
    seed_from_csv(db, csv_path)
