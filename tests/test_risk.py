import pytest

from brain.risk import DEFAULT_THRESHOLDS, DEMO_THRESHOLDS, assess_risk, load_thresholds
from brain.weather import Forecast


def fc(*temps, sim=False):
    return Forecast(times=[f"t{i}" for i in range(len(temps))], temps_c=list(temps), simulated=sim)


DEMO = load_thresholds(DEMO_THRESHOLDS)
REAL = load_thresholds(DEFAULT_THRESHOLDS)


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
    r = assess_risk(fc(-10, -5), crop, REAL)
    assert r.level == "unknown" and "pending" in r.threshold_status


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
