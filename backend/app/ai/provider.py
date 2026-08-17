import logging
from typing import Type, TypeVar

from pydantic import BaseModel

from app.ai.base import AIProvider
from app.ai.errors import AIFailure
from app.ai.fallback import FallbackProvider
from app.ai.gemini import GeminiProvider
from app.ai.groq import GroqProvider
from app.ai.deepseek import DeepSeekProvider
from app.core.config import settings

logger = logging.getLogger("venturepilot.ai.factory")


def build_provider() -> AIProvider:
    """Build the primary provider based on explicit AI_PROVIDER setting or priority fallback:
    Gemini -> Groq -> DeepSeek -> Fallback.
    Never masquerades provider identity."""
    req_provider = settings.AI_PROVIDER.strip().lower()

    if req_provider:
        if req_provider == "gemini":
            if settings.gemini_configured:
                try:
                    return GeminiProvider()
                except AIFailure as exc:
                    logger.warning("Requested Gemini provider failed init: %s", exc.message)
            else:
                logger.warning("Gemini requested via AI_PROVIDER but GEMINI_API_KEY is not set.")
        elif req_provider == "groq":
            if settings.groq_configured:
                try:
                    return GroqProvider()
                except AIFailure as exc:
                    logger.warning("Requested Groq provider failed init: %s", exc.message)
            else:
                logger.warning("Groq requested via AI_PROVIDER but GROQ_API_KEY is not set.")
        elif req_provider == "deepseek":
            if settings.deepseek_configured:
                try:
                    return DeepSeekProvider()
                except AIFailure as exc:
                    logger.warning("Requested DeepSeek provider failed init: %s", exc.message)
            else:
                logger.warning("DeepSeek requested via AI_PROVIDER but DEEPSEEK_API_KEY is not set.")
        elif req_provider == "fallback":
            return FallbackProvider()

    # Priority fallback: Gemini -> Groq -> DeepSeek -> Fallback
    if settings.gemini_configured:
        try:
            return GeminiProvider()
        except AIFailure as exc:
            logger.warning("Gemini provider unavailable: %s", exc.message)

    if settings.groq_configured:
        try:
            return GroqProvider()
        except AIFailure as exc:
            logger.warning("Groq provider unavailable: %s", exc.message)

    if settings.deepseek_configured:
        try:
            return DeepSeekProvider()
        except AIFailure as exc:
            logger.warning("DeepSeek provider unavailable: %s", exc.message)

    logger.info("No live AI provider API keys configured; using deterministic fallback provider.")
    return FallbackProvider()


def get_provider() -> AIProvider:
    # Build dynamically so environment/setting changes take effect predictably
    return build_provider()


async def ai_status() -> dict:
    provider = get_provider()
    is_live = provider.name != "fallback"
    
    models = {
        "gemini": settings.GEMINI_MODEL,
        "groq": settings.GROQ_MODEL,
        "deepseek": settings.DEEPSEEK_MODEL,
        "fallback": "deterministic-v1",
    }
    
    return {
        "provider": provider.name,
        "configured": is_live,
        "mode": "live" if is_live else "fallback",
        "model": models.get(provider.name, "default"),
        "message": (
            f"Active AI Provider: {provider.name.upper()} ({models.get(provider.name, '')})"
            if is_live
            else "Using deterministic fallback provider."
        ),
    }