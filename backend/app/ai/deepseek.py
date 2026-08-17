import logging
import json
from typing import Type, TypeVar
from httpx import AsyncClient
from pydantic import BaseModel

from app.ai.base import AIProvider, AIResult, AIUsage
from app.ai.errors import AIFailure
from app.ai.validation import extract_json_from_text, validate_json_against
from app.core.config import settings

T = TypeVar("T", bound=BaseModel)

logger = logging.getLogger("venturepilot.ai.deepseek")


class DeepSeekProvider(AIProvider):
    """Structured output provider using DeepSeek API via OpenAI-compatible endpoint."""

    name = "deepseek"

    def __init__(self, api_key: str | None = None, model: str | None = None):
        self.key = api_key or settings.DEEPSEEK_API_KEY
        if not self.key:
            raise AIFailure("DeepSeek API key missing", provider=self.name)
        self.model = model or settings.DEEPSEEK_MODEL
        self.base_url = "https://api.deepseek.com/v1/chat/completions"

    async def generate_structured(
        self,
        schema: Type[T],
        system_prompt: str,
        user_prompt: str,
        max_retries: int = 2,
    ) -> AIResult:
        schema_json = schema.model_json_schema()
        json_instruction = (
            f"\n\nCRITICAL: Respond strictly with valid JSON conforming to this JSON schema:\n"
            f"{json.dumps(schema_json)}"
        )
        full_system = system_prompt + json_instruction
        last_error: Exception | None = None

        headers = {
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
        }

        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": full_system},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.3,
            "max_tokens": 4096,
        }

        for attempt in range(max_retries + 1):
            try:
                async with AsyncClient(timeout=30.0) as client:
                    resp = await client.post(self.base_url, headers=headers, json=payload)
                    if resp.status_code != 200:
                        raise Exception(f"HTTP {resp.status_code}: {resp.text}")

                    res_json = resp.json()
                    choices = res_json.get("choices", [])
                    if not choices:
                        raise Exception("No choices in DeepSeek response")
                    text = choices[0].get("message", {}).get("content", "")

                    data = validate_json_against(schema, extract_json_from_text(text))
                    
                    usage_data = res_json.get("usage", {})
                    usage = AIUsage(
                        provider=self.name,
                        model=self.model,
                        prompt_tokens=usage_data.get("prompt_tokens", 0),
                        total_tokens=usage_data.get("total_tokens", 0),
                    )
                    return AIResult(data=data, usage=usage)

            except AIFailure:
                raise
            except Exception as exc:
                logger.warning("DeepSeek call failed (attempt %s): %s", attempt, exc)
                last_error = exc

        raise AIFailure(
            f"DeepSeek failed after {max_retries + 1} attempts: {last_error}",
            provider=self.name,
            retries_used=max_retries,
        )
