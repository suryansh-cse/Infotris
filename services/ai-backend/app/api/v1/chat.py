"""
Chat endpoints — v1.

POST /v1/chat          → non-streaming
POST /v1/chat/stream   → Server-Sent Events
"""
from __future__ import annotations

import json
import logging
from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.core.orchestrator import orchestrator
from app.schemas.chat import ChatRequest, ChatResponse
from app.security.firebase_auth import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    user: Annotated[dict, Depends(get_current_user)],
) -> ChatResponse:
    """
    Non-streaming chat.
    Returns the full assistant reply in one response body.
    """
    return await orchestrator.chat(request, user_id=user["uid"])


@router.post("/stream")
async def chat_stream(
    request: ChatRequest,
    user: Annotated[dict, Depends(get_current_user)],
) -> StreamingResponse:
    """
    Streaming chat via Server-Sent Events.

    Event format:
      data: {"type":"delta","content":"...","conversation_id":"...","model_used":"...","provider":"..."}
      data: {"type":"done","conversation_id":"...","model_used":"...","provider":"..."}
      data: {"type":"error","content":"..."}
    """

    async def event_generator():
        async for chunk in orchestrator.stream_chat(request, user_id=user["uid"]):
            yield f"data: {json.dumps(chunk.model_dump())}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",   # disables nginx proxy buffering
        },
    )
