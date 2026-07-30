"""Authentication routes for YieldSense AI.

These endpoints expose the registration, login, and profile flows to clients.
"""

from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

try:
    from ..authentication.service import AuthService
    from ..schemas.user import TokenResponse, UserLoginRequest, UserRegisterRequest, UserResponse
except ImportError:  # pragma: no cover - supports script-style execution
    from authentication.service import AuthService
    from schemas.user import TokenResponse, UserLoginRequest, UserRegisterRequest, UserResponse

router = APIRouter(tags=["Authentication"])
security = HTTPBearer()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(payload: UserRegisterRequest):
    """Register a new user account."""
    return await AuthService.register_user(payload.name, payload.email, payload.password, payload.role)


@router.post("/login", response_model=TokenResponse)
async def login_user(payload: UserLoginRequest):
    """Authenticate a user and return a JWT access token."""
    print('Auth route: login attempt for', payload.email)
    return await AuthService.authenticate_user(payload.email, payload.password)


@router.get("/profile", response_model=UserResponse)
async def get_profile(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Return the profile of the currently authenticated user."""
    return await AuthService.get_current_user(credentials.credentials)
