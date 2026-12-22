"""
Request and response schemas for the chat API.
All providers normalise to these structures.
"""
from __future__ import annotations

from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field


class MessageRole(str, Enum):
    user = "user"
    assistant = "assistant"
    system = "system"


class Message(BaseModel):
    role: MessageRole
    content: str = Field(..., min_length=1, max_length=32_000)


class ChatRequest(BaseModel):
    messages: list[Message] = Field(..., min_length=1, max_length=50)
    conversation_id: str | None = Field(default=None, max_length=128)
    model_preference: str | None = Field(
        default=None,
        description="Optional hint: 'fast', 'balanced', or 'powerful'",
    )
    stream: bool = False


class ChatResponse(BaseModel):
    conversation_id: str
    message: Message
    model_used: str
    provider: str


class StreamChunk(BaseModel):
    type: Literal["delta", "done", "error"]
    content: str = ""
    conversation_id: str = ""
    model_used: str = ""
    provider: str = ""
