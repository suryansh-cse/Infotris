"""
Infotris AI Backend — application entry point.

Start locally:
  uvicorn app.main:app --reload --port 8000
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import router as v1_router
from app.core.config import settings
from app.core.logging import configure_logging
from app.security.firebase_auth import _get_firebase_app

configure_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Infotris AI backend starting up")
    logger.info("Default AI provider: %s", settings.default_ai_provider)
    _get_firebase_app()
    yield
    logger.info("Infotris AI backend shutting down")


def create_app() -> FastAPI:
    app = FastAPI(
        title="Infotris AI Backend",
        description=(
            "AI-powered learning, reasoning and development environment. "
            "Milestone 1 — foundation."
        ),
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(v1_router)
    return app


app = create_app()
