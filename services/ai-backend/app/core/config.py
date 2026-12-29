"""
Application configuration loaded from environment variables.
Uses pydantic-settings so every value is validated at startup.
"""
from __future__ import annotations

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Firebase
    firebase_service_account_path: str = ""
    firebase_service_account_json: str = ""  # alternative: inline JSON

    # AI providers
    openai_api_key: str = ""
    anthropic_api_key: str = ""
    google_ai_api_key: str = ""

    # Gateway default: "stub" works without any API key
    default_ai_provider: str = "stub"

    # CORS
    allowed_origins: str = "http://localhost:3000"

    # Server
    port: int = 8000
    log_level: str = "info"

    @field_validator("log_level")
    @classmethod
    def _normalise_log_level(cls, v: str) -> str:
        return v.lower()

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()
