"""
Model Gateway — provider-independent interface.

Architecture:
  ModelGateway
    └── routes requests to a ModelProvider
         ├── StubProvider      (no API key, echoes back; for local dev + tests)
         ├── OpenAIProvider    (GPT-4o / GPT-4o-mini)
         ├── AnthropicProvider (Claude 3.5 Sonnet / Haiku)
         └── GoogleAIProvider  (Gemini 1.5 Pro / Flash)

Adding a new provider = implement ModelProvider, register in _PROVIDERS.
"""
from __future__ import annotations

import logging
from abc import ABC, abstractmethod
from collections.abc import AsyncIterator

from app.schemas.chat import Message, MessageRole

logger = logging.getLogger(__name__)


# ── Base interface ────────────────────────────────────────────────────────────

class ModelProvider(ABC):
    """Every provider must implement these two methods."""

    name: str = "base"

    @abstractmethod
    async def complete(
        self,
        messages: list[Message],
        model: str,
    ) -> tuple[str, str]:
        """
        Returns (response_text, model_id_used).
        model_id_used may differ from the requested model (fallback).
        """

    @abstractmethod
    async def stream(
        self,
        messages: list[Message],
        model: str,
    ) -> AsyncIterator[str]:
        """Yields text deltas as they arrive."""


# ── Stub provider (development / testing) ────────────────────────────────────

class StubProvider(ModelProvider):
    """
    Returns a canned response instantly.
    Safe to use without any API key.
    """

    name = "stub"
    _MODEL = "stub-1.0"

    async def complete(
        self,
        messages: list[Message],
        model: str,
    ) -> tuple[str, str]:
        last = next(
            (m.content for m in reversed(messages) if m.role == MessageRole.user),
            "",
        )
        reply = (
            f'[Stub response] You said: "{last}"\n\n'
            "Configure a real AI provider by setting DEFAULT_AI_PROVIDER "
            "and the corresponding API key in your .env file."
        )
        return reply, self._MODEL

    async def stream(
        self,
        messages: list[Message],
        model: str,
    ) -> AsyncIterator[str]:
        text, _ = await self.complete(messages, model)
        for word in text.split(" "):
            yield word + " "


# ── OpenAI provider ───────────────────────────────────────────────────────────

class OpenAIProvider(ModelProvider):
    """
    OpenAI adapter using the official httpx-based API.
    Install: already covered by httpx in requirements.txt.
    Set OPENAI_API_KEY in .env.
    """

    name = "openai"
    _DEFAULT_MODEL = "gpt-4o-mini"
    _BASE_URL = "https://api.openai.com/v1"

    def __init__(self, api_key: str) -> None:
        import httpx
        self._client = httpx.AsyncClient(
            base_url=self._BASE_URL,
            headers={"Authorization": f"Bearer {api_key}"},
            timeout=120,
        )

    def _resolve_model(self, preference: str | None) -> str:
        mapping = {
            "fast": "gpt-4o-mini",
            "balanced": "gpt-4o-mini",
            "powerful": "gpt-4o",
        }
        return mapping.get(preference or "", self._DEFAULT_MODEL)

    def _build_payload(self, messages: list[Message], model: str) -> dict:
        return {
            "model": model,
            "messages": [{"role": m.role.value, "content": m.content} for m in messages],
        }

    async def complete(
        self,
        messages: list[Message],
        model: str,
    ) -> tuple[str, str]:
        resolved = self._resolve_model(model)
        payload = self._build_payload(messages, resolved)
        resp = await self._client.post("/chat/completions", json=payload)
        resp.raise_for_status()
        data = resp.json()
        text: str = data["choices"][0]["message"]["content"]
        return text, resolved

    async def stream(
        self,
        messages: list[Message],
        model: str,
    ) -> AsyncIterator[str]:
        resolved = self._resolve_model(model)
        payload = {**self._build_payload(messages, resolved), "stream": True}
        async with self._client.stream("POST", "/chat/completions", json=payload) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line.startswith("data: "):
                    chunk = line[6:]
                    if chunk.strip() == "[DONE]":
                        return
                    import json
                    try:
                        delta = json.loads(chunk)["choices"][0]["delta"].get("content", "")
                        if delta:
                            yield delta
                    except Exception:
                        continue


# ── Anthropic provider ────────────────────────────────────────────────────────

class AnthropicProvider(ModelProvider):
    """
    Anthropic Claude adapter.
    Set ANTHROPIC_API_KEY in .env.
    """

    name = "anthropic"
    _DEFAULT_MODEL = "claude-3-5-haiku-20241022"
    _BASE_URL = "https://api.anthropic.com/v1"
    _VERSION = "2023-06-01"

    def __init__(self, api_key: str) -> None:
        import httpx
        self._client = httpx.AsyncClient(
            base_url=self._BASE_URL,
            headers={
                "x-api-key": api_key,
                "anthropic-version": self._VERSION,
                "content-type": "application/json",
            },
            timeout=120,
        )

    def _resolve_model(self, preference: str | None) -> str:
        mapping = {
            "fast": "claude-3-5-haiku-20241022",
            "balanced": "claude-3-5-haiku-20241022",
            "powerful": "claude-3-5-sonnet-20241022",
        }
        return mapping.get(preference or "", self._DEFAULT_MODEL)

    def _split_system(self, messages: list[Message]) -> tuple[str, list[dict]]:
        """Anthropic requires system prompt as a top-level field."""
        system = ""
        user_msgs: list[dict] = []
        for m in messages:
            if m.role.value == "system":
                system = m.content
            else:
                user_msgs.append({"role": m.role.value, "content": m.content})
        return system, user_msgs

    async def complete(
        self,
        messages: list[Message],
        model: str,
    ) -> tuple[str, str]:
        resolved = self._resolve_model(model)
        system, msgs = self._split_system(messages)
        payload: dict = {"model": resolved, "messages": msgs, "max_tokens": 4096}
        if system:
            payload["system"] = system
        resp = await self._client.post("/messages", json=payload)
        resp.raise_for_status()
        text: str = resp.json()["content"][0]["text"]
        return text, resolved

    async def stream(
        self,
        messages: list[Message],
        model: str,
    ) -> AsyncIterator[str]:
        resolved = self._resolve_model(model)
        system, msgs = self._split_system(messages)
        payload: dict = {
            "model": resolved,
            "messages": msgs,
            "max_tokens": 4096,
            "stream": True,
        }
        if system:
            payload["system"] = system
        import json
        async with self._client.stream("POST", "/messages", json=payload) as resp:
            resp.raise_for_status()
            async for line in resp.aiter_lines():
                if line.startswith("data: "):
                    try:
                        event = json.loads(line[6:])
                        if event.get("type") == "content_block_delta":
                            delta = event.get("delta", {}).get("text", "")
                            if delta:
                                yield delta
                    except Exception:
                        continue


# ── Gateway ───────────────────────────────────────────────────────────────────

_PROVIDERS: dict[str, ModelProvider] = {}


def _build_providers() -> dict[str, ModelProvider]:
    from app.core.config import settings

    providers: dict[str, ModelProvider] = {
        "stub": StubProvider(),
    }

    if settings.openai_api_key:
        providers["openai"] = OpenAIProvider(settings.openai_api_key)
        logger.info("OpenAI provider registered")

    if settings.anthropic_api_key:
        providers["anthropic"] = AnthropicProvider(settings.anthropic_api_key)
        logger.info("Anthropic provider registered")

    return providers


class ModelGateway:
    """
    Routes requests to the configured provider.
    Falls back to the stub if the preferred provider is unavailable.
    """

    def __init__(self) -> None:
        self._providers = _build_providers()
        from app.core.config import settings
        self._default = settings.default_ai_provider

    def _pick(self, preference: str | None) -> ModelProvider:
        name = preference or self._default
        provider = self._providers.get(name)
        if provider is None:
            logger.warning("Provider '%s' not available, falling back to stub", name)
            provider = self._providers["stub"]
        return provider

    async def complete(
        self,
        messages: list[Message],
        model_preference: str | None = None,
    ) -> tuple[str, str, str]:
        """Returns (text, model_id, provider_name)."""
        provider = self._pick(model_preference)
        text, model_id = await provider.complete(messages, model_preference or "")
        return text, model_id, provider.name

    async def stream(
        self,
        messages: list[Message],
        model_preference: str | None = None,
    ) -> tuple[AsyncIterator[str], str, str]:
        """Returns (delta_iterator, model_id, provider_name)."""
        provider = self._pick(model_preference)
        # For model_id we resolve synchronously to avoid an extra round-trip
        if hasattr(provider, "_resolve_model"):
            model_id = provider._resolve_model(model_preference)  # type: ignore[attr-defined]
        else:
            model_id = getattr(provider, "_DEFAULT_MODEL", "unknown")
        iterator = provider.stream(messages, model_preference or "")
        return iterator, model_id, provider.name


# Singleton — created once at import time, reused across requests
gateway = ModelGateway()
