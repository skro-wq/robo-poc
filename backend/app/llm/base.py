from typing import AsyncIterator, Protocol, runtime_checkable


@runtime_checkable
class LLMProvider(Protocol):
    async def chat(self, messages: list[dict], model: str, max_tokens: int = 4096, temperature: float = 0.7) -> str:
        ...

    async def chat_stream(self, messages: list[dict], model: str, max_tokens: int = 4096, temperature: float = 0.7) -> AsyncIterator[str]:
        ...
