"""Shared MongoDB connection helpers for the YieldSense AI backend."""

from __future__ import annotations

from typing import Any, Optional

from motor.motor_asyncio import AsyncIOMotorClient

try:
    from ..config import settings
except ImportError:  # pragma: no cover - supports script-style execution
    from config import settings


_client: Optional[AsyncIOMotorClient] = None
_database: Any = None


async def connect_to_mongo() -> Any:
    """Create and cache the MongoDB client and database instance."""
    global _client, _database

    if _client is None:
        _client = AsyncIOMotorClient(settings.mongodb_uri)
        _database = _client[settings.database_name]

    return _database


async def close_mongo_connection() -> None:
    """Close the MongoDB client if it has been created."""
    global _client, _database

    if _client is not None:
        _client.close()
        _client = None
        _database = None


def get_database() -> Any:
    """Return the cached database handle, raising an error if the connection is not initialized."""
    if _database is None:
        raise RuntimeError("MongoDB connection has not been initialized")
    return _database


async def get_collection(collection_name: str) -> Any:
    """Return a MongoDB collection for the configured database."""
    database = await connect_to_mongo()
    return database[collection_name]
