"""
Intelligence orchestrator — Milestone 1 implementation.

Processing sequence (spec §3-C):
  1. Auth is verified by the dependency before this is called.
  2. Input validated by Pydantic schemas.
  3. Conversation context loaded (session-only in M1; persistent in M4).
  4. Intent identification (stub in M1; full NLU in M2+).
  5. Memory retrieval (not yet implemented).
  6. Capability selection (single chat capability in M1).
  7. Model selected via ModelGateway.
  8. Response generated.
  9. Response returned / streamed.
 10. Conversation stored (in-memory map in M1; Firestore in M4).

Each step is a clearly named method so future milestones can extend
individual steps without restructuring the whole class.
"""
from __future__ import annotations

import logging
import uuid
from collections import defaultdict
from collections.abc import AsyncIterator

from app.models.gateway import gateway
from app.schemas.chat import ChatRequest, ChatResponse, Message, MessageRole, StreamChunk

logger = logging.getLogger(__name__)

# In-memory session store (M1 only — replaced by Firestore in M4)
_sessions: dict[str, list[Message]] = defaultdict(list)

# System prompt that shapes the AI's teaching behaviour
_SYSTEM_PROMPT = Message(
    role=MessageRole.system,
    content=(
        "You are Infotris AI, an educational assistant for university students "
        "studying engineering and technology. "
        "Your primary goal is to help students understand concepts deeply, "
        "not just provide answers. "
        "\n\nGuidelines:"
        "\n- When a student asks a conceptual question, explain the idea clearly "
        "with examples or analogies before showing code."
        "\n- When a student asks for code, provide a working solution with "
        "clear inline comments explaining each important step."
        "\n- When debugging, guide the student to identify the root cause "
        "rather than silently fixing the code."
        "\n- When a student asks a follow-up, refer back to the earlier "
        "conversation context."
        "\n- Keep responses focused and avoid unnecessary verbosity."
        "\n- If the student explicitly requests a direct solution without "
        "explanation, respect that preference."
        "\n\nYou have strong expertise in: Python, JavaScript/TypeScript, "
        "web development, algorithms, data structures, system design, "
        "and software engineering fundamentals."
    ),
)


class Orchestrator:
    # ── Public interface ──────────────────────────────────────────────────

    async def chat(
        self,
        request: ChatRequest,
        user_id: str,
    ) -> ChatResponse:
        conversation_id, history = self._load_session(request, user_id)
        messages = self._build_messages(history, request)
        text, model_id, provider = await gateway.complete(
            messages, request.model_preference
        )
        reply = Message(role=MessageRole.assistant, content=text)
        self._save_turn(conversation_id, request.messages[-1], reply)
        return ChatResponse(
            conversation_id=conversation_id,
            message=reply,
            model_used=model_id,
            provider=provider,
        )

    async def stream_chat(
        self,
        request: ChatRequest,
        user_id: str,
    ) -> AsyncIterator[StreamChunk]:
        conversation_id, history = self._load_session(request, user_id)
        messages = self._build_messages(history, request)
        delta_iter, model_id, provider = await gateway.stream(
            messages, request.model_preference
        )

        full_text = ""
        try:
            async for delta in delta_iter:
                full_text += delta
                yield StreamChunk(
                    type="delta",
                    content=delta,
                    conversation_id=conversation_id,
                    model_used=model_id,
                    provider=provider,
                )
        except Exception as exc:
            logger.exception("Stream error: %s", exc)
            yield StreamChunk(type="error", content=str(exc))
            return

        reply = Message(role=MessageRole.assistant, content=full_text)
        self._save_turn(conversation_id, request.messages[-1], reply)
        yield StreamChunk(
            type="done",
            conversation_id=conversation_id,
            model_used=model_id,
            provider=provider,
        )

    # ── Private helpers ───────────────────────────────────────────────────

    def _load_session(
        self,
        request: ChatRequest,
        user_id: str,
    ) -> tuple[str, list[Message]]:
        """Return (conversation_id, existing_history)."""
        if request.conversation_id:
            conversation_id = request.conversation_id
        else:
            conversation_id = f"{user_id}_{uuid.uuid4().hex}"
        return conversation_id, list(_sessions[conversation_id])

    def _build_messages(
        self,
        history: list[Message],
        request: ChatRequest,
    ) -> list[Message]:
        """Prepend system prompt, append history, then new user messages."""
        return [_SYSTEM_PROMPT, *history, *request.messages]

    def _save_turn(
        self,
        conversation_id: str,
        user_msg: Message,
        assistant_msg: Message,
    ) -> None:
        _sessions[conversation_id].extend([user_msg, assistant_msg])
        # Keep the last 40 messages to avoid token overflow
        if len(_sessions[conversation_id]) > 40:
            _sessions[conversation_id] = _sessions[conversation_id][-40:]


orchestrator = Orchestrator()
