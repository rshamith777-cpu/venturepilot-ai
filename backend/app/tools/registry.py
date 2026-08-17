import uuid
from typing import Callable

from app.tools.base import BaseTool, ToolDefinition, ToolError, ToolResult
from app.tools.context import AnalyticsContextTool, BusinessContextTool, GoalContextTool


class ToolRegistry:
    """Registry of available tools. Factories receive runtime context."""

    def __init__(
        self,
        db=None,
        business_id: uuid.UUID | None = None,
        factory_override: Callable[[str], BaseTool | None] | None = None,
    ):
        self.db = db
        self.business_id = business_id
        self._factory_override = factory_override

    def get(self, name: str) -> BaseTool:
        if self._factory_override is not None:
            tool = self._factory_override(name)
            if tool is not None:
                return tool
        if self.db is None or self.business_id is None:
            raise ToolError(f"tool registry requires db and business_id for {name}")
        factories = {
            BusinessContextTool.definition.name: lambda: BusinessContextTool(
                self.db, self.business_id
            ),
            GoalContextTool.definition.name: lambda: GoalContextTool(
                self.db, self.business_id
            ),
            AnalyticsContextTool.definition.name: lambda: AnalyticsContextTool(
                self.db, self.business_id
            ),
        }
        factory = factories.get(name)
        if factory is None:
            raise ToolError(f"unknown tool: {name}")
        return factory()

    def list_definitions(self) -> list[ToolDefinition]:
        definitions = [
            BusinessContextTool.definition,
            GoalContextTool.definition,
            AnalyticsContextTool.definition,
        ]
        return definitions


def default_tool_names() -> list[str]:
    return [
        BusinessContextTool.definition.name,
        GoalContextTool.definition.name,
        AnalyticsContextTool.definition.name,
    ]