from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any

from pydantic import BaseModel


class ToolError(Exception):
    def __init__(self, message: str, *, permission_denied: bool = False):
        super().__init__(message)
        self.message = message
        self.permission_denied = permission_denied


@dataclass
class ToolDefinition:
    name: str
    required_scope: str
    sensitive: bool = False
    simulated_ok: bool = True
    description: str | None = None
    budget_limit_cents: int | None = None


@dataclass
class ToolResult:
    output: dict[str, Any]
    simulated: bool = False
    error: str | None = None
    metadata: dict[str, Any] = field(default_factory=dict)


class BaseTool(ABC):
    definition: ToolDefinition

    @abstractmethod
    async def execute(self, agent_scope: str, input_data: dict) -> ToolResult:
        """Execute the tool. Must raise ToolError for failures and
        ToolError(permission_denied=True) for scope violations."""
        ...