"""Data shapes shared with Teammate 2 (the contract). Change only after telling each other."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

# "unknown" = no validated threshold for this crop, so we refuse to guess.
RiskLevel = Literal["none", "watch", "warning", "unknown"]


class Source(BaseModel):
    record_id: str
    source_name: str
    source_url: str
    source_date: str | None = None


class Action(BaseModel):
    action: str
    why: str
    source_ids: list[str]


class Plan(BaseModel):
    """The JSON plan returned to the API and shown in the frontend."""

    farm_id: str
    crop: str
    growth_stage: str | None = None
    risk_level: RiskLevel
    min_temp_c: float | None = None
    min_temp_time: str | None = None
    threshold_status: str
    simulated: bool = False
    actions: list[Action]
    sources: list[Source]
    uncertainty: str
    fallback: bool = False  # True if the AI step failed and a safe default was used
    timestamp: str


# --- What we ask the LLM to return (the LLM does NOT choose the risk level) ---
class LLMAction(BaseModel):
    action: str = Field(min_length=3)
    why: str = Field(min_length=3)
    source_ids: list[str] = Field(min_length=1)


class LLMPlan(BaseModel):
    actions: list[LLMAction] = Field(min_length=1, max_length=6)
    uncertainty: str = Field(min_length=3)


# --- Workflow events feeding the AI Activity Panel ---
class WorkflowEvent(BaseModel):
    step: str
    status: Literal["started", "succeeded", "failed", "skipped"]
    time: str
    detail: str = ""
