"""Long-running background tasks executed by ARQ worker."""
import json

from arq import ArqRedis

from app.config import settings
from app.data.registry import get_data_provider


async def screener_task(ctx: dict, job_id: str, strategy_params: dict) -> dict:
    redis: ArqRedis = ctx["redis"]

    async def progress(done: int, total: int):
        pct = round(done / total * 100)
        await redis.set(f"screener:progress:{job_id}", json.dumps({"done": done, "total": total, "pct": pct}), ex=3600)

    provider = get_data_provider()
    market = strategy_params.get("market", "KOSPI")
    lookback = strategy_params.get("lookback", 20)
    vol_multiplier = strategy_params.get("vol_multiplier", 2.0)
    max_drawdown = strategy_params.get("max_drawdown_pct", 8.0)
    breakout_window = strategy_params.get("breakout_window", 10)
    scan_type = strategy_params.get("type", "breakout")

    breakout_results = []
    pullback_results = []
    meta = {}

    if scan_type in ("breakout", "both"):
        df, m = provider.run_breakout_screener(market, lookback, vol_multiplier, progress)
        breakout_results = df.to_dict("records") if not df.empty else []
        meta["breakout"] = m

    if scan_type in ("pullback", "both"):
        df, m = provider.run_pullback_screener(market, lookback, vol_multiplier, breakout_window, max_drawdown, progress)
        pullback_results = df.to_dict("records") if not df.empty else []
        meta["pullback"] = m

    result = {"breakout": breakout_results, "pullback": pullback_results, "meta": meta}
    await redis.set(f"screener:result:{job_id}", json.dumps(result, default=str), ex=86400)
    await redis.set(f"screener:progress:{job_id}", json.dumps({"done": 1, "total": 1, "pct": 100, "done_flag": True}), ex=3600)
    return result


