from arq.connections import RedisSettings

from app.config import settings
from app.workers.tasks import screener_task


class WorkerSettings:
    functions = [screener_task]
    redis_settings = RedisSettings.from_dsn(settings.redis_url)
    max_jobs = 2
    job_timeout = 900
