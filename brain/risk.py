"""Rule-based risk engine. No AI here. The LLM never decides the risk level.

If a crop has no validated threshold (null), the level is "unknown", never a guess.
"""
from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass
from datetime import datetime
from pathlib import Path

from .knowledge import DATA_DIR
from .weather import Forecast, filter_upcoming

DEFAULT_THRESHOLDS = DATA_DIR / "thresholds.json"
DEMO_THRESHOLDS = DATA_DIR / "demo_thresholds.json"


@dataclass
class RiskResult:
    level: str  # none | watch | warning | unknown
    min_temp_c: float | None
    min_temp_time: str | None
    threshold_status: str
    simulated: bool
    reason: str

    def to_dict(self) -> dict:
        return asdict(self)


def load_thresholds(path: Path | str = DEFAULT_THRESHOLDS) -> dict:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    return {k: v for k, v in data.items() if not k.startswith("_")}


def _resolve_stage_thresholds(cfg: dict, growth_stage: str | None) -> tuple[float | None, float | None, str | None]:
    warning_c, watch_c = cfg.get("warning_c"), cfg.get("watch_c")
    stages = cfg.get("stages") or {}
    if not growth_stage or not stages:
        return warning_c, watch_c, None

    stage_text = growth_stage.strip().lower()
    stage_tokens = set(re.findall(r"[a-z]{3,}", stage_text))
    best_name, best_cfg, best_score = None, None, 0
    for name, scfg in stages.items():
        name_l = name.lower()
        if name_l in stage_text:
            score = 100 + len(name_l)
        else:
            score = len(stage_tokens & set(re.findall(r"[a-z]{3,}", name_l)))
        if score > best_score:
            best_score = score
            best_name = name
            best_cfg = scfg
    if best_cfg is None:
        return warning_c, watch_c, None
    return (
        best_cfg.get("warning_c", warning_c),
        best_cfg.get("watch_c", watch_c),
        best_name,
    )


def assess_risk(
    forecast: Forecast,
    crop: str,
    thresholds: dict,
    growth_stage: str | None = None,
    as_of: datetime | None = None,
) -> RiskResult:
    crop = crop.strip().lower()
    if as_of is not None or (not forecast.simulated and forecast.extra.get("utc_offset_seconds") is not None):
        forecast = filter_upcoming(forecast, now=as_of)

    valid = [(t, tm) for t, tm in zip(forecast.temps_c, forecast.times) if t is not None]
    if not valid:
        return RiskResult("unknown", None, None, "no forecast data", forecast.simulated, "No usable upcoming temperatures in the forecast.")
    min_t, min_time = min(valid, key=lambda p: p[0])

    cfg = thresholds.get(crop)
    if cfg is None:
        return RiskResult("unknown", min_t, min_time, "crop not configured", forecast.simulated, f"No threshold entry for crop '{crop}'.")

    status = cfg.get("status", "unspecified")
    warning_c, watch_c, matched_stage = _resolve_stage_thresholds(cfg, growth_stage)
    if warning_c is None:
        return RiskResult(
            "unknown", min_t, min_time, status, forecast.simulated,
            f"No validated frost threshold for {crop}; risk level not computed (lowest upcoming forecast {min_t} C).",
        )
    if watch_c is not None and watch_c < warning_c:
        raise ValueError(f"Bad thresholds for {crop}: watch_c ({watch_c}) must be >= warning_c ({warning_c})")

    if min_t <= warning_c:
        level = "warning"
    elif watch_c is not None and min_t <= watch_c:
        level = "watch"
    else:
        level = "none"
    stage_note = f" (stage: {matched_stage})" if matched_stage else ""
    return RiskResult(level, min_t, min_time, status, forecast.simulated,
                      f"Lowest upcoming forecast {min_t} C at {min_time}{stage_note}; warning<={warning_c}, watch<={watch_c}.")
