from functools import lru_cache

from app.config import settings


@lru_cache(maxsize=1)
def get_llm_provider():
    provider = settings.llm_provider
    if provider == "bedrock":
        from app.llm.bedrock_provider import BedrockProvider
        return BedrockProvider()
    elif provider == "openrouter":
        from app.llm.openrouter_provider import OpenRouterProvider
        return OpenRouterProvider()
    else:
        from app.llm.anthropic_provider import AnthropicProvider
        return AnthropicProvider()


def get_pipeline_provider():
    """Always use OpenRouter for cheap pipeline tasks (Gemini Flash)."""
    if settings.openrouter_api_key:
        from app.llm.openrouter_provider import OpenRouterProvider
        return OpenRouterProvider()
    return get_llm_provider()
