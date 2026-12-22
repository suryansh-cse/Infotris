"""
Firebase ID-token verification.

Initialises the Firebase Admin SDK once at startup and exposes a
FastAPI dependency that extracts + verifies the Bearer token from
every protected request.
"""
from __future__ import annotations

import json
import logging
from functools import lru_cache
from typing import Annotated

import firebase_admin
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth, credentials

from app.core.config import settings

logger = logging.getLogger(__name__)

_bearer = HTTPBearer(auto_error=True)


@lru_cache(maxsize=1)
def _get_firebase_app() -> firebase_admin.App | None:
    """Initialise the Firebase Admin SDK exactly once."""
    if firebase_admin._DEFAULT_APP_NAME in firebase_admin._apps:
        return firebase_admin.get_app()

    cred: credentials.Base | None = None

    if settings.firebase_service_account_json:
        # Inline JSON (useful for Cloud Run secrets)
        try:
            sa_dict = json.loads(settings.firebase_service_account_json)
            cred = credentials.Certificate(sa_dict)
        except Exception:
            logger.warning("Could not parse FIREBASE_SERVICE_ACCOUNT_JSON — auth disabled")

    elif settings.firebase_service_account_path:
        try:
            cred = credentials.Certificate(settings.firebase_service_account_path)
        except Exception:
            logger.warning(
                "Could not load service account from %s — auth disabled",
                settings.firebase_service_account_path,
            )

    if cred is None:
        logger.warning(
            "No Firebase credentials configured. "
            "All protected endpoints will reject requests."
        )
        return None

    app = firebase_admin.initialize_app(cred)
    logger.info("Firebase Admin SDK initialised")
    return app


async def get_current_user(
    credentials_: Annotated[HTTPAuthorizationCredentials, Depends(_bearer)],
) -> dict:
    """
    FastAPI dependency.
    Verifies the Firebase ID token and returns the decoded token claims.
    Raises HTTP 401 on any failure.
    """
    app = _get_firebase_app()
    if app is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is not configured.",
        )

    try:
        decoded = auth.verify_id_token(credentials_.credentials)
        return decoded
    except auth.ExpiredIdTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired.")
    except auth.InvalidIdTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token.")
    except Exception as exc:
        logger.exception("Unexpected auth error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed.",
        )
