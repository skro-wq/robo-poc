import json

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import optional_user
from app.database import get_db
from app.services.chat_service import stream_chat

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    messages: list[dict]
    active_strategy: dict | None = None


@router.post("/stream")
async def chat_stream(req: ChatRequest, db: Session = Depends(get_db), user_id: int | None = Depends(optional_user)):
    async def event_stream():
        async for chunk in stream_chat(req.messages, db, user_id, req.active_strategy):
            yield f"data: {json.dumps({'text': chunk})}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
