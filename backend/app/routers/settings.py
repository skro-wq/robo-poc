from fastapi import APIRouter

from app.config import settings

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("")
def get_settings():
    return {
        "llm_provider": settings.llm_provider,
        "data_provider": settings.data_provider,
        "available_providers": {
            "llm": ["anthropic", "openrouter", "bedrock"],
            "data": ["yfinance", "mock"],
        },
        "models": {
            "anthropic": ["claude-sonnet-4-6", "claude-opus-4-7", "claude-haiku-4-5-20251001"],
            "openrouter": ["google/gemini-2.0-flash-001", "anthropic/claude-sonnet-4-5", "openai/gpt-4o"],
            "bedrock": ["anthropic.claude-sonnet-4-5-20251001-v1:0"],
        },
    }
