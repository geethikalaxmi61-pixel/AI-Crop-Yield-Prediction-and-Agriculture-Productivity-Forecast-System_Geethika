"""Backward-compatible MongoDB connection helpers.

This module re-exports the shared database service so existing imports continue
to work while the project uses the cleaner modular database layer.
"""

from .database import close_mongo_connection, connect_to_mongo, get_collection, get_database

__all__ = [
    "connect_to_mongo",
    "close_mongo_connection",
    "get_database",
    "get_collection",
]
