import logging
from typing import Type, TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel

from app.ai.base import AIProvider, AIResult, AIUsage
from app.ai.errors import AIFailure
from app.ai.validation import extract_json_from_text, validate_json_against
from app.core.config import settings

T = TypeVar("T", bound=BaseModel)

logger = logging.getLogger("venturepilot.ai.gemini")


def sanitize_gemini_schema(value):
    """Recursively strip unsupported JSON Schema keys (e.g. exclusiveMinimum/Maximum) for Gemini API compatibility."""
    if isinstance(value, dict):
        result = {}
        for key, item in value.items():
            if key in ("exclusiveMinimum", "exclusiveMaximum"):
                continue
            result[key] = sanitize_gemini_schema(item)
        return result
    if isinstance(value, list):
        return [sanitize_gemini_schema(item) for item in value]
    return value


class GeminiProvider(AIProvider):
    """Structured output via Google Gemini using the google-genai SDK."""

    name = "gemini"

    def __init__(self, api_key: str | None = None, model: str | None = None):
        key = api_key or settings.GEMINI_API_KEY
        if not key:
            raise AIFailure(
                "Gemini API key missing", provider=self.name
            )
        self.model = model or settings.GEMINI_MODEL
        self.client = genai.Client(api_key=key)

    async def generate_structured(
        self,
        schema: Type[T],
        system_prompt: str,
        user_prompt: str,
        max_retries: int = 2,
    ) -> AIResult:
        import json
        raw_schema_json = schema.model_json_schema()
        sanitized_schema = sanitize_gemini_schema(raw_schema_json)
        full_system = (
            f"{system_prompt}\n\nRespond ONLY with valid JSON conforming to this schema:\n"
            f"{json.dumps(sanitized_schema)}"
        )
        last_error: Exception | None = None

        for attempt in range(max_retries + 1):
            try:
                response = await self.client.aio.models.generate_content(
                    model=self.model,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=full_system,
                        response_mime_type="application/json",
                        response_schema=sanitized_schema,
                        max_output_tokens=4096,
                        temperature=0.3,
                    ),
                )
                text = response.text or ""
                # Use resilient JSON parsing; schema may be applied by the model.
                try:
                    data = validate_json_against(schema, extract_json_from_text(text))
                except Exception as parse_err:
                    logger.warning(
                        "Gemini output failed validation (attempt %s): %s",
                        attempt,
                        parse_err,
                    )
                    last_error = parse_err
                    continue

                usage = AIUsage(
                    provider=self.name,
                    model=self.model,
                    prompt_tokens=getattr(
                        response.usage_metadata, "prompt_token_count", 0
                    )
                    if response.usage_metadata
                    else 0,
                    total_tokens=getattr(
                        response.usage_metadata, "total_token_count", 0
                    )
                    if response.usage_metadata
                    else 0,
                )
                return AIResult(data=data, usage=usage)

            except AIFailure:
                raise
            except Exception as exc:  # network, auth, model errors
                logger.warning(
                    "Gemini call failed (attempt %s): %s", attempt, exc
                )
                last_error = exc

        raise AIFailure(
            f"Gemini failed after {max_retries + 1} attempts: {last_error}",
            provider=self.name,
            retries_used=max_retries,
        )