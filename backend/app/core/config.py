from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import make_url
from sqlalchemy.exc import ArgumentError


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)

    app_env: Literal["development", "test"] = "development"
    database_url: SecretStr | None = None
    openai_api_key: SecretStr = SecretStr("")
    openai_extraction_model: str = "gpt-4o-mini"
    openai_interpretation_model: str = "gpt-4o-mini"
    openai_timeout_seconds: float = Field(default=30, ge=1, le=120)
    openai_max_retries: int = Field(default=1, ge=0, le=2)
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    max_upload_size_mb: int = Field(default=10, ge=1, le=10)
    ai_requests_per_minute: int = Field(default=12, ge=1, le=60)
    container_local: bool = False

    @field_validator("cors_origins")
    @classmethod
    def validate_origins(cls, origins: list[str]) -> list[str]:
        for origin in origins:
            parsed = urlsplit(origin)
            if (
                parsed.scheme not in {"http", "https"}
                or parsed.hostname not in {"localhost", "127.0.0.1"}
                or parsed.username is not None
                or parsed.path
                or parsed.query
                or parsed.fragment
            ):
                raise ValueError("Use explicit loopback frontend origins.")
        return origins

    @field_validator("database_url")
    @classmethod
    def validate_database(cls, secret: SecretStr | None) -> SecretStr | None:
        if secret is not None:
            try:
                valid = make_url(secret.get_secret_value()).drivername == "postgresql+psycopg"
            except (ArgumentError, ValueError, TypeError):
                valid = False
            if not valid:
                raise ValueError("DATABASE_URL requires the postgresql+psycopg driver.")
        return secret

    @property
    def upload_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024
