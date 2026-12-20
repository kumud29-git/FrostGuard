import pytest

from brain.weather import Forecast, get_forecast, parse_open_meteo, simulate_drop, simulate_to_min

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
