from datetime import datetime, timezone

import pytest

from brain.risk import DEFAULT_THRESHOLDS, DEMO_THRESHOLDS, assess_risk, load_thresholds
from brain.weather import Forecast


def fc(*temps, sim=False):
    return Forecast(times=[f"t{i}" for i in range(len(temps))], temps_c=list(temps), simulated=sim)


DEMO = load_thresholds(DEMO_THRESHOLDS)
REAL = load_thresholds(DEFAULT_THRESHOLDS)
PENDING = {
    "potato": {"watch_c": None, "warning_c": None, "status": "pending expert validation"},
    "wheat": {"watch_c": None, "warning_c": None, "status": "pending expert validation"},
    "mustard": {"watch_c": None, "warning_c": None, "status": "pending expert validation"},
}


@pytest.mark.parametrize("crop", ["potato", "wheat", "mustard"])
@pytest.mark.parametrize("temps,expected", [
    ((8, 6, 5), "none"),
    ((8, 3.01), "none"),
    ((8, 3.0), "watch"),
    ((8, 1.0), "watch"),
    ((8, 0.01), "watch"),
    ((8, 0.0), "warning"),
    ((8, -4), "warning"),
])
def test_levels_with_demo_thresholds(crop, temps, expected):
    assert assess_risk(fc(*temps), crop, DEMO).level == expected


@pytest.mark.parametrize("crop", ["potato", "wheat", "mustard"])
def test_pending_thresholds_never_guess(crop):
    r = assess_risk(fc(-10, -5), crop, PENDING)
    assert r.level == "unknown" and "pending" in r.threshold_status


@pytest.mark.parametrize("crop,temps,expected", [
    ("potato", (8.0, 5.0), "none"),
    ("potato", (8.0, 3.5), "watch"),
    ("potato", (8.0, 0.0), "warning"),
    ("wheat", (8.0, 4.0), "none"),
    ("wheat", (8.0, 1.5), "watch"),
    ("wheat", (8.0, -1.5), "warning"),
    ("mustard", (8.0, 4.0), "none"),
    ("mustard", (8.0, 2.0), "watch"),
    ("mustard", (8.0, -1.5), "warning"),
])
def test_real_thresholds_classify_risk(crop, temps, expected):
    r = assess_risk(fc(*temps), crop, REAL)
    assert r.level == expected and r.threshold_status != "validated"


def test_wheat_and_mustard_thresholds_differ_by_growth_stage():
    assert assess_risk(fc(5.0, -2.0), "wheat", REAL, growth_stage="vegetative").level == "watch"
    assert assess_risk(fc(5.0, -2.0), "wheat", REAL, growth_stage="flowering").level == "warning"
    assert assess_risk(fc(5.0, -2.0), "mustard", REAL, growth_stage="vegetative").level == "watch"
    assert assess_risk(fc(5.0, -2.0), "mustard", REAL, growth_stage="flowering").level == "warning"


def test_assess_risk_ignores_elapsed_hours_with_as_of():
    f = Forecast(
        times=["2026-12-20T06:00", "2026-12-20T22:00", "2026-12-21T06:00"],
        temps_c=[-2.0, 8.0, 6.0],
        extra={"utc_offset_seconds": 19800},
    )
    r = assess_risk(f, "potato", REAL, as_of=datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    assert r.level == "none" and r.min_temp_c == 6.0 and r.min_temp_time == "2026-12-21T06:00"


def test_unknown_crop():
    assert assess_risk(fc(1), "banana", DEMO).level == "unknown"


def test_no_data():
    assert assess_risk(fc(None, None), "potato", DEMO).level == "unknown"


def test_min_time_reported_and_simulated_flag_passes_through():
    r = assess_risk(fc(5, -1, 2, sim=True), "potato", DEMO)
    assert r.min_temp_c == -1 and r.min_temp_time == "t1" and r.simulated


def test_bad_threshold_order_raises():
    with pytest.raises(ValueError):
        assess_risk(fc(1), "potato", {"potato": {"watch_c": -1, "warning_c": 2, "status": "x"}})
