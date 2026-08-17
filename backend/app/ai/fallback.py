import logging
from typing import Callable, Type, TypeVar

from pydantic import BaseModel

from app.ai.base import AIProvider, AIResult, AIUsage
from app.ai.errors import AIFailure

T = TypeVar("T", bound=BaseModel)

logger = logging.getLogger("venturepilot.ai.fallback")


class FallbackProvider(AIProvider):
    """Deterministic local fallback. Never claims to be Gemini.

    The fallback accepts an optional `generator` callable so tests and services
    can inject domain-specific deterministic responses. If none is provided, a
    generic empty-structured response is produced (the AI CEO service injects
    business-specific generators)."""

    name = "fallback"

    def __init__(
        self,
        generator: Callable[[Type[T], str, str], dict] | None = None,
    ):
        self.generator = generator

    def _default_generate(self, schema: Type[T]) -> dict:
        """Minimal valid shape for common schemas used in the vertical slice."""
        name = schema.__name__
        if name == "GoalAnalysis":
            return {
                "summary": "Fallback analysis: goal acknowledged.",
                "target_metric": "customers",
                "target_value": 1,
                "assumptions": [],
                "risks": [],
            }
        if name == "Strategy":
            return {
                "objective": "Fallback objective",
                "strategy_summary": "Fallback deterministic strategy.",
                "tasks": [
                    {
                        "title": "Analyze goal context",
                        "agent_id": "research",
                        "priority": 3,
                        "description": "Fallback research task.",
                    }
                ],
                "recommended_agents": ["research"],
                "expected_metrics": [],
                "approval_requirements": [],
            }
        if name == "CEOPlanResult":
            return {
                "goal_analysis": {
                    "summary": "Fallback analysis: goal acknowledged.",
                    "target_metric": "customers",
                    "target_value": 1,
                    "assumptions": [],
                    "risks": [],
                },
                "strategy": {
                    "objective": "Fallback objective",
                    "strategy_summary": "Fallback deterministic strategy.",
                    "tasks": [
                        {
                            "title": "Analyze goal context",
                            "agent_id": "research",
                            "priority": 3,
                            "description": "Fallback research task.",
                        }
                    ],
                    "recommended_agents": ["research"],
                    "expected_metrics": [],
                    "approval_requirements": [],
                },
            }
        if name == "DecisionSchema":
            return {
                "rationale": "Fallback decision: continue monitoring progress.",
                "action_type": "monitor",
                "recommended_next_action": "Review goal progress in the command center.",
                "expected_impact": "Continued progress tracking.",
                "risk": "Low.",
                "requires_approval": False,
            }
        if name == "ResearchResult":
            return {
                "summary": "Fallback research summary.",
                "segments": [],
                "competitors": [],
                "opportunities": [],
                "rationale": "Deterministic fallback research.",
                "insights": [],
            }
        # Generic: drop required scalar defaults best-effort.
        raise AIFailure(f"fallback cannot generate schema {name}", provider=self.name)

    async def generate_structured(
        self,
        schema: Type[T],
        system_prompt: str,
        user_prompt: str,
        max_retries: int = 2,
    ) -> AIResult:
        raw = self._default_generate(schema)
        if self.generator is not None:
            try:
                raw = self.generator(schema, system_prompt, user_prompt)
            except Exception as exc:
                logger.warning("fallback generator failed: %s", exc)
        try:
            data = schema.model_validate(raw)
        except Exception as exc:
            raise AIFailure(
                f"fallback produced invalid output: {exc}", provider=self.name
            ) from exc
        return AIResult(
            data=data,
            usage=AIUsage(prompt_tokens=0, total_tokens=0, provider=self.name),
        )