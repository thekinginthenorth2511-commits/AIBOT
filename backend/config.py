from pathlib import Path
from pydantic import Field, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict


ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    gemini_api_key: str = Field(default="")
    gemini_model: str = Field(default="gemini-3.1-flash-lite")
    ai_max_output_tokens: int = Field(default=300, ge=1, le=300)
    ai_max_input_chars: int = Field(default=3000, ge=100, le=10000)
    ai_max_message_length: int = Field(default=1000, ge=1, le=1000)
    ai_max_history_messages: int = Field(default=6, ge=0, le=6)
    ai_temperature: float = Field(default=0.2, ge=0.0, le=2.0)
    ai_rate_limit: str = Field(default="10/minute")
    product_rate_limit: str = Field(default="60/minute")
    app_env: str = Field(default="development")
    frontend_origin: str = Field(default="http://127.0.0.1:5500")
    ai_timeout_seconds: float = Field(default=20.0, ge=1.0, le=60.0)
    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )


def load_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as exc:
        raise RuntimeError("Invalid application configuration") from exc


settings = load_settings()
