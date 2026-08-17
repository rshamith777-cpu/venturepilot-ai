import json
import logging
import re
from typing import Type, TypeVar

from pydantic import BaseModel, ValidationError

T = TypeVar("T", bound=BaseModel)

logger = logging.getLogger("venturepilot.ai")


def extract_json_from_text(text: str) -> str:
    """Extract the largest JSON object/array from text that may contain prose,
    fenced code blocks, or trailing punctuation."""
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\s*", "", text)
        text = re.sub(r"\s*```$", "", text).strip()

    # Find the first { or [ and match balanced braces.
    start = -1
    for i, ch in enumerate(text):
        if ch in "{[":  # noqa: E501
            start = i
            break
    if start == -1:
        raise ValueError("no JSON payload found in AI output")

    depth = 0
    in_string = False
    escape = False
    for j in range(start, len(text)):
        ch = text[j]
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
        elif ch in "[{":
            depth += 1
        elif ch in "]}":
            depth -= 1
            if depth == 0:
                return text[start : j + 1]
    raise ValueError("unbalanced JSON payload in AI output")


def validate_json_against(schema: Type[T], raw: str) -> T:
    """Parse `raw` as JSON and validate against a Pydantic schema."""
    payload = json.loads(raw)
    return schema.model_validate(payload)


def repair_missing_fields(schema: Type[T], data: dict) -> dict | None:
    """Best-effort repair of common model-dump divergences. Returns repaired dict
    or None if repair is not possible."""
    if not hasattr(schema, "model_validate"):
        return None
    for key in getattr(schema, "model_fields", {}):
        field_info = schema.model_fields[key]
        if key not in data and field_info.is_required():
            return None
    return data


def get_json_schema(schema: Type[T]) -> dict:
    return schema.model_json_schema()