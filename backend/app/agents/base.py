from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any

from pydantic import BaseModel


@dataclass
class AgentAction:
    tool_name: str
    input: dict
    output: dict | None = None
    error: str | None = None
    approval_required: bool = False
    approval_id: str | None = None
    simulated: bool = False


@dataclass
class AgentRunResult:
    agent_id: str
    task_id: str | None
    status: str  # "completed" | "failed"
    actions: list[AgentAction] = field(default_factory=list)
    output: dict | None = None
    rationale: str = ""
    error: str | None = None
    prompt_tokens: int = 0
    total_tokens: int = 0
    model: str | None = None


class AgentError(Exception):
    def __init__(self, message: str, *, retriable: bool = False):
        super().__init__(message)
        self.message = message
        self.retriable = retriable


class Agent(ABC):
    id: str
    name: str
    purpose: str
    allowed_tools: list[str]
    permission_scope: str
    input_schema: type[BaseModel] | None = None
    output_schema: type[BaseModel] | None = None
    max_retries: int = 2
    timeout_seconds: int = 30
    requires_approval_default: bool = False

    @abstractmethod
    async def run(self, context: dict, input_data: dict) -> AgentRunResult:
        ...