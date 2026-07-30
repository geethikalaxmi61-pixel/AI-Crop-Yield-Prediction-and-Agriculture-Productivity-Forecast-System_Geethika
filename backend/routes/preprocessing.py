"""Preprocessing API routes for YieldSense AI.

These routes allow authenticated users to preprocess their own uploaded datasets,
while admins can preprocess any uploaded dataset.
"""

from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

try:
    from ..authentication.service import AuthService
    from ..preprocessing.preprocessing import PreprocessingService
except ImportError:  # pragma: no cover - supports script-style execution
    from authentication.service import AuthService
    from preprocessing.preprocessing import PreprocessingService

router = APIRouter(tags=["Preprocessing"])
security = HTTPBearer()


@router.post("/preprocess/{dataset_id}", status_code=status.HTTP_200_OK)
async def preprocess_dataset(dataset_id: str, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Run preprocessing on an uploaded dataset for the authenticated user."""
    current_user = await AuthService.get_current_user(credentials.credentials)
    return await PreprocessingService.preprocess_dataset(dataset_id, current_user)
