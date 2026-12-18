"""AI workflow: retrieve cards -> compute risk -> call LLM -> validate -> retry once -> safe fallback."""
from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from datetime import datetime, timezone

from pydantic import ValidationError

from .knowledge import retrieve_cards
from .models import Action, LLMPlan, Plan, Source, WorkflowEvent
from .prompts import SYSTEM_PROMPT, build_user_prompt
from .risk import assess_risk
from .weather import Forecast

FALLBACK_ACTION = Action(
    action="Check the latest forecast and contact your local Krishi Vigyan Kendra (KVK) or state agricultural university for frost advice before acting.",
    why="Automated guidance could not be produced safely, so no crop-specific advice is given.",
    source_ids=[],
)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@dataclass
class EventLog:
    events: list[WorkflowEvent] = field(default_factory=list)

    def add(self, step: str, status: str, detail: str = "") -> None:
        self.events.append(WorkflowEvent(step=step, status=status, time=_now(), detail=detail))


@dataclass
class AssessmentResult:
    plan: Plan
    events: list[WorkflowEvent]

    def to_dict(self) -> dict:
        return {"plan": self.plan.model_dump(), "events": [e.model_dump() for e in self.events]}


def extract_json(text: str) -> dict:
    """Pull one JSON object out of a model reply (tolerates ``` fences and chatter)."""
    text = re.sub(r"```(?:json)?", "", text)
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        raise ValueError("no JSON object found in reply")
    return json.loads(text[start : end + 1])


def parse_and_validate(reply: str, allowed_ids: set[str]) -> LLMPlan:
    plan = LLMPlan.model_validate(extract_json(reply))
    for a in plan.actions:
        bad = [s for s in a.source_ids if s not in allowed_ids]
        if bad:
            raise ValueError(f"unknown source_ids {bad}; allowed: {sorted(allowed_ids)}")
    return plan


def _uncertainty(llm_text: str, risk) -> str:
    notes = [llm_text.strip()]
    if risk.simulated:
        notes.append("The temperatures are SIMULATED, not a real forecast.")
    if risk.level == "unknown":
        notes.append("No validated frost threshold exists for this crop, so no risk level was computed.")
    elif risk.threshold_status.strip().lower() != "validated":
        notes.append(f"Risk thresholds are not expert validated (status: {risk.threshold_status}).")
    return " ".join(n for n in notes if n)


def run_assessment(farm: dict, forecast: Forecast, thresholds: dict, cards: list[dict], llm,
                   farmer_notes: str = "", max_retries: int = 1) -> AssessmentResult:
    """farm = {"farm_id", "crop", "growth_stage"}. llm = callable(system, user) -> str."""
    log = EventLog()
    crop = farm["crop"]

    risk = assess_risk(forecast, crop, thresholds)
    log.add("risk_check", "succeeded", f"{risk.level}: {risk.reason}")

    picked = retrieve_cards(cards, crop, farm.get("growth_stage"))
    log.add("retrieve_cards", "succeeded", f"{len(picked)} cards: {[c['record_id'] for c in picked]}")
    allowed = {c["record_id"] for c in picked}
    by_id = {c["record_id"]: c for c in picked}

    llm_plan, error = None, ""
    for attempt in range(1, max_retries + 2):
        step = f"llm_attempt_{attempt}"
        log.add(step, "started")
        try:
            reply = llm(SYSTEM_PROMPT, build_user_prompt(farm, risk.to_dict(), picked, farmer_notes, error))
            llm_plan = parse_and_validate(reply, allowed)
            log.add(step, "succeeded")
            log.add("validate", "succeeded", "schema and citations OK")
            break
        except (ValueError, ValidationError, KeyError, TypeError) as e:  # bad JSON / schema / fake citation
            error = str(e)[:300]
            log.add(step, "failed", error)
        except Exception as e:  # network / AWS errors: do not loop forever
            error = f"{type(e).__name__}: {e}"[:300]
            log.add(step, "failed", error)
            break

    if llm_plan is not None:
        actions = [Action(**a.model_dump()) for a in llm_plan.actions]
        cited = list(dict.fromkeys(s for a in actions for s in a.source_ids))
        sources = [Source(record_id=i, source_name=by_id[i]["source_name"], source_url=by_id[i]["source_url"],
                          source_date=by_id[i].get("source_date")) for i in cited]
        uncertainty, fallback = _uncertainty(llm_plan.uncertainty, risk), False
    else:
        log.add("fallback", "succeeded", "using safe default plan")
        actions, sources, fallback = [FALLBACK_ACTION], [], True
        uncertainty = _uncertainty("The AI step failed validation, so only a generic safe default is shown.", risk)

    plan = Plan(
        farm_id=farm["farm_id"], crop=crop, growth_stage=farm.get("growth_stage"),
        risk_level=risk.level,  # always from the rule engine, never from the LLM
        min_temp_c=risk.min_temp_c, min_temp_time=risk.min_temp_time,
        threshold_status=risk.threshold_status, simulated=risk.simulated,
        actions=actions, sources=sources, uncertainty=uncertainty, fallback=fallback, timestamp=_now(),
    )
    log.add("build_plan", "succeeded")
    return AssessmentResult(plan=plan, events=log.events)
