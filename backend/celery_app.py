from celery import Celery
from config import settings

celery_app = Celery(
    "marketplace",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["backend.tasks"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=1000,
)

# Celery beat schedule for periodic tasks
celery_app.conf.beat_schedule = {
    "cleanup-expired-tokens-every-day": {
        "task": "backend.tasks.cleanup_expired_tokens",
        "schedule": 86400.0,  # Every 24 hours
    },
    "send-daily-notifications": {
        "task": "backend.tasks.send_daily_notifications",
        "schedule": 86400.0,  # Every 24 hours
    },
    "update-product-views-analytics": {
        "task": "backend.tasks.update_product_analytics",
        "schedule": 3600.0,  # Every hour
    },
}
