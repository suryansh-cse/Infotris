"""
Chat endpoint tests using the stub provider.
No real API keys or Firebase credentials required.
"""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch

from app.main import app


# Bypass Firebase auth for unit tests
def _mock_user():
    return {"uid": "test-user-123", "email": "test@example.com"}


@pytest.fixture
def client():
    from app.security.firebase_auth import get_current_user
    app.dependency_overrides[get_current_user] = _mock_user
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_chat_stub_response(client):
    resp = client.post("/v1/chat", json={
        "messages": [{"role": "user", "content": "Hello, what is a variable?"}],
        "stream": False,
    })
    assert resp.status_code == 200
    body = resp.json()
    assert body["provider"] == "stub"
    assert body["message"]["role"] == "assistant"
    assert len(body["message"]["content"]) > 0
    assert "conversation_id" in body


def test_chat_carries_conversation_id(client):
    # First turn
    r1 = client.post("/v1/chat", json={
        "messages": [{"role": "user", "content": "First message"}],
    })
    conv_id = r1.json()["conversation_id"]

    # Second turn with the same conversation_id
    r2 = client.post("/v1/chat", json={
        "messages": [{"role": "user", "content": "Second message"}],
        "conversation_id": conv_id,
    })
    assert r2.json()["conversation_id"] == conv_id


def test_chat_requires_auth():
    """Without the auth override, the endpoint should reject the request."""
    with TestClient(app) as c:
        resp = c.post("/v1/chat", json={
            "messages": [{"role": "user", "content": "hi"}],
        })
    # 401 (Firebase not configured) or 403 (missing header) — both mean auth is enforced
    assert resp.status_code in (401, 403, 503)
