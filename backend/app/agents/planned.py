from app.agents.base import Agent, AgentRunResult


class _PlannedAgent(Agent):
    """Placeholder for agents not yet implemented in the vertical slice.
    Status is 'planned' in the registry; they never claim to run."""

    status_hint = "planned"

    async def run(self, context: dict, input_data: dict) -> AgentRunResult:
        return AgentRunResult(
            agent_id=self.id,
            task_id=input_data.get("task_id"),
            status="failed",
            error=f"agent {self.id} is planned, not yet implemented",
        )


class ProspectingAgent(_PlannedAgent):
    id = "prospecting"
    name = "Prospecting Agent"
    purpose = "Find and qualify leads."
    allowed_tools = ["business_context_tool", "goal_context_tool"]
    permission_scope = "read-write:leads"


class SalesIntelligenceAgent(_PlannedAgent):
    id = "sales_intelligence"
    name = "Sales Intelligence Agent"
    purpose = "Score leads and identify buying signals."
    allowed_tools = ["business_context_tool", "goal_context_tool"]
    permission_scope = "read-write:leads"


class MarketingAgent(_PlannedAgent):
    id = "marketing"
    name = "Marketing Agent"
    purpose = "Campaign/content strategy and offers."
    allowed_tools = ["business_context_tool", "goal_context_tool"]
    permission_scope = "read-write:campaigns"


class AnalyticsAgent(_PlannedAgent):
    id = "analytics"
    name = "Analytics Agent"
    purpose = "Performance and campaign analysis."
    allowed_tools = ["analytics_context_tool", "goal_context_tool"]
    permission_scope = "read:analytics"