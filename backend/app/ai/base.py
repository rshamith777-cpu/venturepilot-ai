from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Type, TypeVar

from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


@dataclass
class AIUsage:
    prompt_tokens: int = 0
    total_tokens: int = 0
    provider: str = ""
    model: str | None = None


@dataclass
class AIResult:
    """Validated structured output from an AI provider."""

    data: BaseModel
    usage: AIUsage = field(default_factory=AIUsage)


class AIProvider(ABC):
    """Provider abstraction. Application code depends only on this interface."""

    name: str = "base"

    @abstractmethod
    async def generate_structured(
        self,
        schema: Type[T],
        system_prompt: str,
        user_prompt: str,
        max_retries: int = 2,
    ) -> AIResult:
        """Generate output conforming to `schema`, or raise AIFailure."""
        ...

    async def health(self) -> dict:
        return {"provider": self.name, "configured": True}