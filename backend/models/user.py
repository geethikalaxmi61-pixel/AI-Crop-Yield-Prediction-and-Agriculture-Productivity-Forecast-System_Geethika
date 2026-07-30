"""User-related data models for the authentication module.

These Pydantic models define the structure of user documents and validate the
fields before they are stored in MongoDB or returned by the API.
"""

from datetime import datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

RoleType = Literal["Farmer", "Researcher", "Admin"]


class UserModel(BaseModel):
    """Represents a user document stored in MongoDB."""

    id: Optional[str] = Field(default=None, alias="_id")
    name: str = Field(..., min_length=2, max_length=100)
    email: str
    password_hash: str
    role: RoleType = "Farmer"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        """Ensure the email contains a basic valid format."""
        if "@" not in value or "." not in value.split("@")[-1]:
            raise ValueError("email must be a valid email address")
        return value.lower()

    model_config = ConfigDict(populate_by_name=True, extra="ignore")
