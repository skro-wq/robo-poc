from typing import AsyncIterator

import anthropic

from app.config import settings

DEFAULT_MODEL = "claude-sonnet-4-6"


class AnthropicProvider:
    def __init__(self):
        self._client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    async def chat(self, messages: list[dict], model: str = DEFAULT_MODEL, max_tokens: int = 4096, temperature: float = 0.7) -> str:
        system, msgs = _split_system(messages)
        kwargs = dict(model=model, max_tokens=max_tokens, messages=msgs)
        if system:
            kwargs["system"] = system
        response = await self._client.messages.create(**kwargs)
        return response.content[0].text

    async def chat_stream(self, messages: list[dict], model: str = DEFAULT_MODEL, max_tokens: int = 4096, temperature: float = 0.7) -> AsyncIterator[str]:
        system, msgs = _split_system(messages)
        kwargs = dict(model=model, max_tokens=max_tokens, messages=msgs)
        if system:
            kwargs["system"] = system
        async with self._client.messages.stream(**kwargs) as stream:
            async for text in stream.text_stream:
                yield text


def _split_system(messages: list[dict]) -> tuple[str, list[dict]]:
    system = ""
    filtered = []
    for m in messages:
        if m["role"] == "system":
            system = m["content"]
        else:
            filtered.append(m)
    return system, filtered
