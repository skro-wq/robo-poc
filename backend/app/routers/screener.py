import json
import uuid

from arq.connections import ArqRedis, create_pool
from arq.connections import RedisSettings
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.config import settings

router = APIRouter(prefix="/api/screener", tags=["screener"])


class ScreenerRunRequest(BaseModel):
    strategy_params: dict


async def get_redis() -> ArqRedis:
    return await create_pool(RedisSettings.from_dsn(settings.redis_url))


@router.post("/run")
async def run_screener(req: ScreenerRunRequest):
    redis = await get_redis()
    job_id = str(uuid.uuid4())
    await redis.enqueue_job("screener_task", job_id, req.strategy_params)
    return {"job_id": job_id}


@router.get("/status/{job_id}")
async def screener_status(job_id: str):
    redis = await get_redis()
    progress_raw = await redis.get(f"screener:progress:{job_id}")
    result_raw = await redis.get(f"screener:result:{job_id}")
    progress = json.loads(progress_raw) if progress_raw else {"pct": 0, "done_flag": False}
    result = json.loads(result_raw) if result_raw else None
    return {"progress": progress, "result": result, "done": progress.get("done_flag", False)}


@router.get("/progress/{job_id}")
async def screener_progress_sse(job_id: str):
    redis = await get_redis()

    async def event_stream():
        import asyncio
        while True:
            raw = await redis.get(f"screener:progress:{job_id}")
            progress = json.loads(raw) if raw else {"pct": 0, "done_flag": False}
            yield f"data: {json.dumps(progress)}\n\n"
            if progress.get("done_flag"):
                break
            await asyncio.sleep(2)

    return StreamingResponse(event_stream(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
