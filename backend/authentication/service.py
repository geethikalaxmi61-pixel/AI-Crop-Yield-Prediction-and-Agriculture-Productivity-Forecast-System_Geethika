"""Authentication business logic for YieldSense AI.

This service handles password hashing, JWT creation, token verification, and
user lookup so the API routes remain thin and focused on request handling.
"""

from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from fastapi import HTTPException, status
from jose import JWTError, jwt
from passlib.context import CryptContext

try:
    from ..config import settings
    from ..database.database import get_collection
    from ..models.user import UserModel
    from ..schemas.user import UserResponse
except ImportError:  # pragma: no cover - supports script-style execution
    from config import settings
    from database.database import get_collection
    from models.user import UserModel
    from schemas.user import UserResponse

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class AuthService:
    """Encapsulates authentication operations for the backend."""

    @staticmethod
    def hash_password(password: str) -> str:
        """Hash a plaintext password using bcrypt."""
        return pwd_context.hash(password)

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify a plaintext password against a stored hash."""
        return pwd_context.verify(plain_password, hashed_password)

    @staticmethod
    def create_access_token(data: dict[str, Any]) -> str:
        """Create a signed JWT access token."""
        payload = data.copy()
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
        payload.update({"exp": expires_at})
        return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

    @staticmethod
    def decode_access_token(token: str) -> dict[str, Any]:
        """Decode and validate a JWT token."""
        try:
            return jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
        except JWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            ) from exc

    @staticmethod
    async def register_user(name: str, email: str, password: str, role: str) -> dict[str, Any]:
        """Register a new user and persist the document in MongoDB."""
        users_collection = await get_collection("users")
        normalized_email = email.lower()

        if await users_collection.find_one({"email": normalized_email}):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists")

        now = datetime.now(timezone.utc)
        user_document = {
            "name": name,
            "email": normalized_email,
            "password_hash": AuthService.hash_password(password),
            "role": role,
            "created_at": now,
            "updated_at": now,
        }

        result = await users_collection.insert_one(user_document)
        created_user = await users_collection.find_one({"_id": result.inserted_id})
        return AuthService.serialize_user(created_user)

    @staticmethod
    async def authenticate_user(email: str, password: str) -> dict[str, Any]:
        """Authenticate a user and return a JWT token."""
        users_collection = await get_collection("users")
        login_history = await get_collection("login_history")

        user_document = await users_collection.find_one({"email": email.lower()})

        # Failed login
        if not user_document or not AuthService.verify_password(
            password, user_document.get("password_hash", "")
        ):
            await login_history.insert_one({
                "email": email.lower(),
                "status": "Failed",
                "reason": "Invalid email or password",
                "login_time": datetime.now(timezone.utc)
            })

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        # Generate JWT
        token = AuthService.create_access_token({
            "sub": user_document["email"],
            "role": user_document.get("role", "Farmer"),
        })

        # Successful login
        await login_history.insert_one({
            "user_id": str(user_document["_id"]),
            "name": user_document["name"],
            "email": user_document["email"],
            "role": user_document["role"],
            "status": "Success",
            "login_time": datetime.now(timezone.utc)
        })

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": AuthService.serialize_user(user_document),
        }

    @staticmethod
    async def get_current_user(token: str) -> dict[str, Any]:
        """Retrieve the authenticated user from a JWT token."""
        payload = AuthService.decode_access_token(token)
        email = payload.get("sub")

        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload")

        users_collection = await get_collection("users")
        user_document = await users_collection.find_one({"email": email.lower()})

        if not user_document:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

        return AuthService.serialize_user(user_document)

    @staticmethod
    def serialize_user(user_document: Optional[dict[str, Any]]) -> dict[str, Any]:
        """Convert a MongoDB document to a safe API response payload."""
        if not user_document:
            return {}

        payload = dict(user_document)
        payload["id"] = str(payload.pop("_id")) if "_id" in payload else None
        payload.pop("password_hash", None)
        return UserResponse(**payload).model_dump(by_alias=True, exclude_none=True)
    