import uuid
from typing import Callable

from app.agents.base import Agent
from app.agents.planned import (
    AnalyticsAgent,
    MarketingAgent,
    ProspectingAgent,
    SalesIntelligenceAgent,
)
from app.agents.research import ResearchAgent

AGENT_SEEDS: list[dict] = [
    {
        "id": "research",
        "name": "Market Research Agent",
        "purpose": "Research market, competitors, trends, opportunities.",
        "allowed_tools": [
            "business_context_tool",
            "goal_context_tool",
            "analytics_context_tool",
        ],
        "permission_scope": "read:internal",
        "status": "active",
    },
    {
        "id": "prospecting",
        "name": "Prospecting Agent",
        "purpose": "Find and qualify leads.",
        "allowed_tools": ["business_context_tool", "goal_context_tool"],
        "permission_scope": "read-write:leads",
        "status": "planned",
    },
    {
        "id": "sales_intelligence",
        "name": "Sales Intelligence Agent",
        "purpose": "Score leads and identify buying signals.",
        "allowed_tools": ["business_context_tool", "goal_context_tool"],
        "permission_scope": "read-write:leads",
        "status": "planned",
    },
    {
        "id": "marketing",
        "name": "Marketing Agent",
        "purpose": "Campaign/content strategy and offers.",
        "allowed_tools": ["business_context_tool", "goal_context_tool"],
        "permission_scope": "read-write:campaigns",
        "status": "planned",
    },
    {
        "id": "analytics",
        "name": "Analytics Agent",
        "purpose": "Performance and campaign analysis.",
        "allowed_tools": ["analytics_context_tool", "goal_context_tool"],
        "permission_scope": "read:analytics",
        "status": "planned",
    },
]


class AgentRegistry:
    def __init__(self, tool_factory: Callable[[str], object] | None = None):
        self._tool_factory = tool_factory
        self._agents: dict[str, Agent] = {
            agent.id: agent
            for agent in [
                ResearchAgent(),
                ProspectingAgent(),
                MarketingAgent(),
                SalesIntelligenceAgent(),
                AnalyticsAgent(),
            ]
        }

    def get(self, agent_id: str) -> Agent | None:
        return self._agents.get(agent_id)

    def registered_ids(self) -> list[str]:
        return sorted(self._agents)

    def list(self) -> list[Agent]:
        return list(self._agents.values())


def seed_data() -> list[dict]:
    return AGENT_SEEDS