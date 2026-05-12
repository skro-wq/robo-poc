"""Builds LLM context from DB state and active strategy, then streams responses."""
import json
from typing import AsyncIterator

from sqlalchemy.orm import Session

from app.llm.registry import get_llm_provider
from app.services.portfolio_service import compute_holdings

SYSTEM_PROMPT = """You are a Korean stock market analyst assistant for the TradingPick robo-advisor.
You help users analyze their portfolio, interpret screening results, and make informed trade decisions.

Guidelines:
- Be concise but thorough in analysis
- Always present trade advice as conditional scenarios ("if X, consider Y")
- Cite specific numbers from the context provided
- End each analysis with one relevant investing quote (different each time)
- Express amounts in KRW (원) or %
- Acknowledge market uncertainty in your advice
"""


def build_context(db: Session, user_id: int | None, active_strategy: dict | None, screener_results: list[dict] | None = None) -> str:
    holdings = compute_holdings(db, user_id)
    parts = []
    if holdings:
        parts.append("## Current Portfolio Holdings")
        for h in holdings:
            line = f"- {h['name']} ({h['ticker']}): {int(h['quantity'])} shares @ avg ₩{h['avg_cost']:,.0f}"
            if h.get("current_price"):
                line += f" | current ₩{h['current_price']:,.0f} | P&L {h['pnl_pct']:+.1f}%"
            parts.append(line)
    if active_strategy:
        parts.append("\n## Active Trading Strategy")
        parts.append(f"Name: {active_strategy['name']}")
        parts.append(f"Params: {json.dumps(active_strategy['params'], ensure_ascii=False)}")
    if screener_results:
        parts.append("\n## Latest Screener Results")
        for r in screener_results[:10]:
            parts.append(f"- {r.get('회사명', '')} ({r.get('종목코드', '')}): ₩{r.get('종가', 0):,.0f} | vol ratio {r.get('거래량배율', 0):.1f}x")
    return "\n".join(parts)


async def stream_chat(messages: list[dict], db: Session, user_id: int | None, active_strategy: dict | None) -> AsyncIterator[str]:
    context = build_context(db, user_id, active_strategy)
    system_with_context = SYSTEM_PROMPT
    if context:
        system_with_context += f"\n\n## Current Session Context\n{context}"

    full_messages = [{"role": "system", "content": system_with_context}] + messages
    provider = get_llm_provider()
    async for chunk in provider.chat_stream(full_messages, model=_default_model()):
        yield chunk


def _default_model() -> str:
    from app.config import settings
    if settings.llm_provider == "bedrock":
        return "anthropic.claude-sonnet-4-5-20251001-v1:0"
    elif settings.llm_provider == "openrouter":
        return "anthropic/claude-sonnet-4-5"
    return "claude-sonnet-4-6"
