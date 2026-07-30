"""Schemas for authentication request and response payloads.

These schemas define the contract for the registration, login, and profile API
endpoints.
"""

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator

RoleType = Literal["Farmer", "Researcher", "Admin"]


class UserRegisterRequest(BaseModel):
    """Payload used when a new user registers."""

    name: str = Field(..., min_length=2, max_length=100)
    email: str
    password: str = Field(..., min_length=6)
    role: RoleType = "Farmer"

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        """Ensure the email contains a basic valid format."""
        if "@" not in value or "." not in value.split("@")[-1]:
            raise ValueError("email must be a valid email address")
        return value.lower()


class UserLoginRequest(BaseModel):
    """Payload used when a user logs in."""

    email: str
    password: str = Field(..., min_length=6)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        """Ensure the email contains a basic valid format."""
        if "@" not in value or "." not in value.split("@")[-1]:
            raise ValueError("email must be a valid email address")
        return value.lower()


class UserResponse(BaseModel):
    """Safe user data returned by the API."""

    id: Optional[str] = None
    name: str
    email: str
    role: RoleType
    created_at: datetime


class TokenResponse(BaseModel):
    """JWT response returned after successful login."""

    access_token: str
    token_type: str = "bearer"
    user: Optional[UserResponse] = None
