from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:////data/tradingpick.db"
    redis_url: str = "redis://localhost:6379"

    llm_provider: str = "anthropic"
    anthropic_api_key: str = ""
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "us-east-1"
    openrouter_api_key: str = ""
    pipeline_model: str = "google/gemini-2.0-flash-001"

    dart_api_key: str = ""
    data_provider: str = "yfinance"

    jwt_secret: str = "change-me-in-production"
    nextauth_secret: str = "change-me-in-production"


settings = Settings()
