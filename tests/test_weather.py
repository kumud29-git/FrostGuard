from datetime import datetime, timezone

import pytest

from brain.weather import Forecast, filter_upcoming, get_forecast, parse_open_meteo, simulate_drop, simulate_to_min

PAYLOAD = {"hourly": {"time": ["2026-12-19T00:00", "2026-12-19T01:00", "2026-12-19T02:00"],
                      "temperature_2m": [6.0, 4.5, None]}}


class FakeResp:
    def raise_for_status(self): pass
    def json(self): return PAYLOAD


def test_parse():
    f = parse_open_meteo(PAYLOAD)
    assert f.temps_c == [6.0, 4.5, None] and not f.simulated


def test_parse_bad_payload():
    with pytest.raises(ValueError):
        parse_open_meteo({"hourly": {}})


def test_get_forecast_uses_http_get():
    seen = {}
    def fake_get(url, params, timeout):
        seen.update(params)
        return FakeResp()
    f = get_forecast(30.9, 75.85, http_get=fake_get)
    assert seen["hourly"] == "temperature_2m" and len(f.times) == 3


def test_simulate_is_labelled_and_handles_none():
    f = simulate_drop(parse_open_meteo(PAYLOAD), 5)
    assert f.simulated and f.source == "SIMULATED" and "SIMULATED" in f.note
    assert f.temps_c == [1.0, -0.5, None]


def test_simulate_to_min():
    f = simulate_to_min(parse_open_meteo(PAYLOAD), -2)
    assert min(t for t in f.temps_c if t is not None) == -2


def test_original_forecast_not_mutated():
    f = parse_open_meteo(PAYLOAD)
    simulate_drop(f, 3)
    assert f.temps_c == [6.0, 4.5, None] and not f.simulated


def test_parse_open_meteo_filters_elapsed_hours_in_farm_timezone():
    payload = {
        "utc_offset_seconds": 19800,  # Asia/Kolkata (+05:30)
        "timezone": "Asia/Kolkata",
        "hourly": {
            "time": ["2026-12-20T06:00", "2026-12-20T18:00", "2026-12-20T21:00", "2026-12-20T22:00"],
            "temperature_2m": [1.0, 12.0, 8.0, 6.5],
        },
    }
    # 15:00 UTC = 20:30 IST -> 06:00, 18:00 are elapsed; 21:00 and 22:00 are upcoming
    now_utc = datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc)
    f = parse_open_meteo(payload, now=now_utc)
    assert f.times == ["2026-12-20T21:00", "2026-12-20T22:00"]
    assert f.temps_c == [8.0, 6.5]


def test_get_forecast_requests_upcoming_hours():
    seen = {}

    def fake_get(url, params, timeout):
        seen.update(params)
        return FakeResp()

    get_forecast(30.9, 75.85, days=3, http_get=fake_get)
    assert seen["forecast_hours"] == 72 and seen["past_hours"] == 0


def test_simulate_after_upcoming_filter_excludes_elapsed_min():
    f = Forecast(
        times=["2026-12-20T06:00", "2026-12-20T22:00", "2026-12-21T06:00"],
        temps_c=[2.0, 9.0, 4.0],
        extra={"utc_offset_seconds": 19800},
    )
    upcoming = filter_upcoming(f, now=datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc))
    sim = simulate_to_min(upcoming, -1.0)
    assert sim.times == ["2026-12-20T22:00", "2026-12-21T06:00"]
    assert sim.temps_c == [4.0, -1.0]
