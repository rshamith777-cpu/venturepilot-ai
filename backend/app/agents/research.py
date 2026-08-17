from typing import Any

from app.agents.base import Agent, AgentAction, AgentRunResult
from app.ai.errors import AIFailure
from app.ai.provider import get_provider
from app.schemas.ai import ResearchResult


class ResearchAgent(Agent):
    id = "research"
    name = "Market Research Agent"
    purpose = "Analyze business context and goal to produce structured market insights."
    allowed_tools = [
        "business_context_tool",
        "goal_context_tool",
        "analytics_context_tool",
    ]
    permission_scope = "read:internal"
    max_retries = 2
    timeout_seconds = 30

    async def run(self, context: dict, input_data: dict) -> AgentRunResult:
        actions: list[AgentAction] = []
        tool_registry = context.get("tool_registry")

        gathered: dict[str, Any] = {}
        for name in self.allowed_tools:
            tool = tool_registry.get(name) if tool_registry else None
            if tool is None:
                continue
            try:
                result = await tool.execute(self.permission_scope, input_data)
                gathered[name] = result.output
                actions.append(
                    AgentAction(
                        tool_name=name,
                        input=input_data,
                        output=result.output,
                        simulated=result.simulated,
                    )
                )
            except Exception as exc:  # tool failure -> record and continue
                actions.append(
                    AgentAction(tool_name=name, input=input_data, error=str(exc))
                )

        context_block = {
            "business": gathered.get("business_context_tool", {}),
            "goal": gathered.get("goal_context_tool", {}).get("goal", {}),
            "internal_context": gathered,
        }

        try:
            ai_result = await self._generate_research(context_block)
        except AIFailure as exc:
            return AgentRunResult(
                agent_id=self.id,
                task_id=input_data.get("task_id"),
                status="failed",
                actions=actions,
                error=f"research failed: {exc.message}",
            )

        research: ResearchResult = ai_result.data
        return AgentRunResult(
            agent_id=self.id,
            task_id=input_data.get("task_id"),
            status="completed",
            actions=actions,
            output=research.model_dump(),
            rationale=research.rationale,
            prompt_tokens=ai_result.usage.prompt_tokens,
            total_tokens=ai_result.usage.total_tokens,
            model=ai_result.usage.model,
        )

    async def _generate_research(self, context: dict):
        provider = get_provider()
        system = (
            "You are the VenturePilot AI Market Research Agent. Analyze the "
            "provided business context and goal. Return only valid JSON matching "
            "the schema. Never fabricate external data; use only provided context."
        )
        user = (
            "Produce structured market research for this business goal.\n"
            f"CONTEXT:\n{context}\n"
        )
        return await provider.generate_structured(ResearchResult, system, user)