"""Application configuration settings for YieldSense AI backend.

This module centralizes environment-based configuration so the services and
startup logic can stay clean and testable.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Load runtime settings from environment variables or a local .env file."""

    app_name: str = "YieldSense AI API"
    app_version: str = "0.1.0"
    environment: str = "development"

    mongodb_uri: str = "mongodb://localhost:27017"
    database_name: str = "yieldsense"

    jwt_secret_key: str = "dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
