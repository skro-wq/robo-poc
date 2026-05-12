from typing import AsyncIterator

from openai import AsyncOpenAI

from app.config import settings

DEFAULT_MODEL = "google/gemini-2.0-flash-001"


class OpenRouterProvider:
    def __init__(self):
        self._client = AsyncOpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=settings.openrouter_api_key,
        )

    async def chat(self, messages: list[dict], model: str = DEFAULT_MODEL, max_tokens: int = 4096, temperature: float = 0.7) -> str:
        response = await self._client.chat.completions.create(
            model=model,
            messages=messages,
            max_tokens=max_tokens,
            temperature=temperature,
        )
        return response.choices[0].message.content or ""

    async def chat_stream(self, messages: list[dict], model: str = DEFAULT_MODEL, max_tokens: int = 4096, temperature: float = 0.7) -> AsyncIterator[str]:
        stream = await self._client.chat.completions.create(
            model=model,
            messages=messages,
            max_tokens=max_tokens,
            temperature=temperature,
            stream=True,
        )
        async for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta
