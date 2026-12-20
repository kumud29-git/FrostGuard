"""Weather client (Open-Meteo, no API key) plus clearly labelled SIMULATED scenarios."""
from __future__ import annotations

from dataclasses import dataclass, field, replace

import requests

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"


@dataclass
class Forecast:
    times: list[str]
    temps_c: list[float | None]
    source: str = "open-meteo"
    simulated: bool = False
    note: str = ""
    extra: dict = field(default_factory=dict)

    def to_dict(self) -> dict:
        return {
            "times": self.times,
            "temps_c": self.temps_c,
            "source": self.source,
            "simulated": self.simulated,
            "note": self.note,
        }


def parse_open_meteo(payload: dict) -> Forecast:
    hourly = payload.get("hourly") or {}
    times, temps = hourly.get("time"), hourly.get("temperature_2m")
    if not times or temps is None or len(times) != len(temps):
        raise ValueError("Unexpected Open-Meteo response: missing hourly temperature_2m")
    return Forecast(times=list(times), temps_c=list(temps))


def get_forecast(lat: float, lon: float, days: int = 3, timeout: int = 10, http_get=requests.get) -> Forecast:
    """Real forecast of hourly air temperature (2 m). Raises on network/HTTP errors."""
    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "temperature_2m",
        "forecast_days": days,
        "timezone": "auto",
    }
    resp = http_get(OPEN_METEO_URL, params=params, timeout=timeout)
    resp.raise_for_status()
    return parse_open_meteo(resp.json())


def simulate_drop(forecast: Forecast, drop_c: float) -> Forecast:
    """SIMULATED: subtract drop_c from every hour. Output is always flagged simulated."""
    temps = [None if t is None else round(t - drop_c, 2) for t in forecast.temps_c]
    return replace(
        forecast,
        temps_c=temps,
        source="SIMULATED",
        simulated=True,
        note=f"SIMULATED: real forecast lowered by {drop_c} C",
    )


def simulate_to_min(forecast: Forecast, target_min_c: float) -> Forecast:
    """SIMULATED: shift the forecast so its lowest hour equals target_min_c."""
    valid = [t for t in forecast.temps_c if t is not None]
    if not valid:
        raise ValueError("forecast has no valid temperatures")
    return simulate_drop(forecast, min(valid) - target_min_c)
