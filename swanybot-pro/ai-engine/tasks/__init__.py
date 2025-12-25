"""Celery tasks for async build processing"""
import os
from celery import Celery

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "swanybot_tasks",
    broker=redis_url,
    backend=redis_url,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes max
    task_soft_time_limit=240,  # 4 minutes soft limit
)


@celery_app.task(bind=True, max_retries=3)
def process_build(self, build_id: str, description: str, mode: str):
    """Process a build asynchronously"""
    import asyncio
    from services.claude_service import ClaudeService
    from services.code_generator import CodeGenerator

    try:
        claude_service = ClaudeService()
        code_generator = CodeGenerator(claude_service)

        # Run async code in sync context
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            result = loop.run_until_complete(
                code_generator.generate(build_id, description, mode)
            )
            return {
                "success": result.success,
                "build_id": result.build_id,
                "code": result.code,
                "error": result.error,
                "tokens_used": result.tokens_used,
                "duration": result.duration,
            }
        finally:
            loop.close()

    except Exception as exc:
        # Retry with exponential backoff
        raise self.retry(exc=exc, countdown=2 ** self.request.retries)


@celery_app.task
def notify_build_complete(build_id: str, success: bool, webhook_url: str = None):
    """Notify external systems about build completion"""
    import httpx

    if not webhook_url:
        webhook_url = os.getenv("BACKEND_URL", "http://localhost:4000")
        webhook_url = f"{webhook_url}/webhook/build-complete"

    try:
        with httpx.Client() as client:
            response = client.post(
                webhook_url,
                json={"build_id": build_id, "success": success},
                timeout=10.0,
            )
            return response.status_code == 200
    except Exception:
        return False
