from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
import redis
from celery import Celery

from app.core.config import settings
from app.core.database import get_db
from app.core.redis_client import get_redis
from app.api.v1.api import api_router
from app.core.exceptions import setup_exception_handlers

# Initialize FastAPI app
app = FastAPI(
    title="LeetCode Clone API",
    description="Платформа для решения задач программирования",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup exception handlers
setup_exception_handlers(app)

# Include API routes
app.include_router(api_router, prefix="/api/v1")

# Initialize Celery
celery_app = Celery(
    "leetcode_clone",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=["app.tasks"]
)

@app.get("/")
async def root():
    return {"message": "LeetCode Clone API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
