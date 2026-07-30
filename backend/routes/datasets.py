"""Dataset upload and management API routes.

These endpoints allow authenticated users to upload CSV datasets and retrieve
or remove them according to their role.
"""

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
import os
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi import Response
from fastapi.responses import FileResponse

try:
    from ..authentication.service import AuthService
    from ..schemas.dataset import DatasetSummaryResponse, DatasetUploadResponse
    from ..services.dataset_service import DatasetService
    from ..schemas.dataset import DashboardStatsResponse
except ImportError:  # pragma: no cover - supports script-style execution
    from authentication.service import AuthService
    from schemas.dataset import DatasetSummaryResponse, DatasetUploadResponse, DashboardStatsResponse
    from services.dataset_service import DatasetService

router = APIRouter(tags=["Datasets"])
security = HTTPBearer()


@router.post("/upload-dataset", response_model=DatasetUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: UploadFile = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    """Upload a CSV dataset for the authenticated user."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    return await DatasetService.upload_dataset(file, current_user)


@router.post("/upload", response_model=DatasetUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_dataset_alias(
    file: UploadFile = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    """Alias route for compatibility with older clients."""
    return await upload_dataset(file=file, credentials=credentials)


@router.get("/datasets", response_model=list[DatasetSummaryResponse])
async def list_datasets(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """List datasets visible to the current user."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    include_all = current_user.get("role") == "Admin"
    return await DatasetService.list_datasets(current_user, include_all=include_all)


@router.get("/datasets/{dataset_id}", response_model=DatasetSummaryResponse)
async def get_dataset(dataset_id: str, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Retrieve a single dataset if the current user is authorized to view it."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    dataset = await DatasetService.get_dataset(dataset_id)

    if current_user.get("role") != "Admin" and dataset.get("userId") != current_user.get("id"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    return dataset


@router.delete("/datasets/{dataset_id}")
async def delete_dataset(dataset_id: str, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Delete a dataset record and its file if the current user is an admin."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    dataset = await DatasetService.get_dataset(dataset_id)

    # allow owners or admins to delete
    if current_user.get("role") != "Admin" and dataset.get("userId") != current_user.get("id"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this dataset")

    return await DatasetService.delete_dataset(dataset_id)


@router.get("/dashboard", response_model=DashboardStatsResponse)
async def dashboard_stats(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Return dashboard statistics for the authenticated user (Admin or Farmer)."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    stats = await DatasetService.get_dashboard_statistics(current_user)
    return stats


@router.get("/datasets/{dataset_id}/download")
async def download_dataset(dataset_id: str, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Download the stored dataset file if the user is authorized."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    dataset = await DatasetService.get_dataset(dataset_id)

    if current_user.get("role") != "Admin" and dataset.get("userId") != current_user.get("id"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to download this dataset")

    file_path = dataset.get("filePath")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    return FileResponse(path=file_path, filename=dataset.get("originalFileName"))
