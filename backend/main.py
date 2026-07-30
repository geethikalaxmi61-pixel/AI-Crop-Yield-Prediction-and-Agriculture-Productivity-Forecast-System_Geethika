"""Main FastAPI application entrypoint for YieldSense AI.

This file boots the API server, configures middleware, and initializes the
MongoDB connection lifecycle for the backend service.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from .config import settings
    from .database.database import close_mongo_connection, connect_to_mongo
    from .routes.auth import router as auth_router
    from .routes.datasets import router as datasets_router
    from .routes.preprocessing import router as preprocessing_router
except ImportError:  # pragma: no cover - supports running as a script
    from config import settings
    from database.database import close_mongo_connection, connect_to_mongo
    from routes.auth import router as auth_router
    from routes.datasets import router as datasets_router
    from routes.preprocessing import router as preprocessing_router


@asynccontextmanager
async def lifespan(app_: FastAPI):
    """Initialize and cleanly close shared backend resources on startup and shutdown."""
    await connect_to_mongo()
    try:
        yield
    finally:
        await close_mongo_connection()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Milestone 1 backend foundation for YieldSense AI.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="")
app.include_router(datasets_router, prefix="")
app.include_router(preprocessing_router, prefix="")


@app.get("/health")
async def health_check():
    """Simple health check endpoint for system verification."""
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.environment,
    }
