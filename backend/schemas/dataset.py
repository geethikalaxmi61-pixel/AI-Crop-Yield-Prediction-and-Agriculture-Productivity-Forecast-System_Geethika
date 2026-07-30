"""Schemas for dataset upload and listing endpoints.

These schemas define the request and response payloads for dataset operations.
"""

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field


class DatasetUploadResponse(BaseModel):
    """Response returned after a dataset upload succeeds."""

    id: str
    userId: str
    datasetName: str
    originalFileName: str
    filePath: str
    fileSize: int
    uploadedAt: datetime
    status: str


class DatasetSummaryResponse(BaseModel):
    """Summary payload used for dataset listing and statistics."""

    id: str
    userId: str
    datasetName: str
    originalFileName: str
    filePath: str
    fileSize: int
    uploadedAt: datetime
    status: str


class DashboardStatsResponse(BaseModel):
    """Dashboard payload used for admin and farmer summaries."""

    total_uploads: int
    processed_files: int
    storage_used: int
    last_upload: Optional[datetime]
    recent_activity: list[Any] = Field(default_factory=list)
    total_users: Optional[int] = None
    total_datasets: Optional[int] = None
    recent_users: Optional[list[Any]] = None
