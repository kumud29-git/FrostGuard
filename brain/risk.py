"""Rule-based risk engine. No AI here. The LLM never decides the risk level.

If a crop has no validated threshold (null), the level is "unknown", never a guess.
"""
from __future__ import annotations

import json
from dataclasses import asdict, dataclass
from pathlib import Path

from .knowledge import DATA_DIR
from .weather import Forecast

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


def assess_risk(forecast: Forecast, crop: str, thresholds: dict) -> RiskResult:
    crop = crop.strip().lower()
    valid = [(t, tm) for t, tm in zip(forecast.temps_c, forecast.times) if t is not None]
    if not valid:
        return RiskResult("unknown", None, None, "no forecast data", forecast.simulated, "No usable temperatures in the forecast.")
    min_t, min_time = min(valid, key=lambda p: p[0])

    cfg = thresholds.get(crop)
    if cfg is None:
        return RiskResult("unknown", min_t, min_time, "crop not configured", forecast.simulated, f"No threshold entry for crop '{crop}'.")

    status = cfg.get("status", "unspecified")
    warning_c, watch_c = cfg.get("warning_c"), cfg.get("watch_c")
    if warning_c is None:
        return RiskResult(
            "unknown", min_t, min_time, status, forecast.simulated,
            f"No validated frost threshold for {crop}; risk level not computed (lowest forecast {min_t} C).",
        )
    if watch_c is not None and watch_c < warning_c:
        raise ValueError(f"Bad thresholds for {crop}: watch_c ({watch_c}) must be >= warning_c ({warning_c})")

    if min_t <= warning_c:
        level = "warning"
    elif watch_c is not None and min_t <= watch_c:
        level = "watch"
    else:
        level = "none"
    return RiskResult(level, min_t, min_time, status, forecast.simulated,
                      f"Lowest forecast {min_t} C at {min_time}; warning<={warning_c}, watch<={watch_c}.")
