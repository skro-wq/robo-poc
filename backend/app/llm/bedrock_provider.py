import json
from typing import AsyncIterator

import boto3

from app.config import settings

DEFAULT_MODEL = "anthropic.claude-sonnet-4-5-20251001-v1:0"


class BedrockProvider:
    def __init__(self):
        self._client = boto3.client(
            "bedrock-runtime",
            region_name=settings.aws_region,
            aws_access_key_id=settings.aws_access_key_id or None,
            aws_secret_access_key=settings.aws_secret_access_key or None,
        )

    async def chat(self, messages: list[dict], model: str = DEFAULT_MODEL, max_tokens: int = 4096, temperature: float = 0.7) -> str:
        system, msgs = _split_system(messages)
        body = {"anthropic_version": "bedrock-2023-05-31", "max_tokens": max_tokens, "messages": msgs}
        if system:
            body["system"] = system
        response = self._client.invoke_model(modelId=model, body=json.dumps(body))
        result = json.loads(response["body"].read())
        return result["content"][0]["text"]

    async def chat_stream(self, messages: list[dict], model: str = DEFAULT_MODEL, max_tokens: int = 4096, temperature: float = 0.7) -> AsyncIterator[str]:
        system, msgs = _split_system(messages)
        body = {"anthropic_version": "bedrock-2023-05-31", "max_tokens": max_tokens, "messages": msgs}
        if system:
            body["system"] = system
        response = self._client.invoke_model_with_response_stream(modelId=model, body=json.dumps(body))
        for event in response["body"]:
            chunk = json.loads(event["chunk"]["bytes"])
            if chunk.get("type") == "content_block_delta":
                yield chunk["delta"].get("text", "")


def _split_system(messages: list[dict]) -> tuple[str, list[dict]]:
    system = ""
    filtered = []
    for m in messages:
        if m["role"] == "system":
            system = m["content"]
        else:
            filtered.append(m)
    return system, filtered
