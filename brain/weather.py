"""Weather client (Open-Meteo, no API key) plus clearly labelled SIMULATED scenarios."""
from __future__ import annotations

from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta, timezone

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


def _parse_iso_datetime(value: str) -> datetime | None:
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def _resolve_cutoff(now: datetime | None, offset_sec: int | None) -> datetime | None:
    if now is None:
        if offset_sec is None:
            return None
        return (datetime.now(timezone.utc) + timedelta(seconds=int(offset_sec))).replace(tzinfo=None)
    if now.tzinfo is not None:
        if offset_sec is not None:
            return (now.astimezone(timezone.utc) + timedelta(seconds=int(offset_sec))).replace(tzinfo=None)
        return now.replace(tzinfo=None)
    return now


def filter_upcoming(forecast: Forecast, now: datetime | None = None) -> Forecast:
    """Keep only forecast entries at or after `now` in the forecast's local time."""
    offset_raw = forecast.extra.get("utc_offset_seconds")
    offset_sec = int(offset_raw) if offset_raw is not None else None
    cutoff = _resolve_cutoff(now, offset_sec)
    if cutoff is None:
        return forecast

    times, temps = [], []
    for tm, temp in zip(forecast.times, forecast.temps_c):
        dt = _parse_iso_datetime(tm)
        if dt is None:
            # Keep synthetic non-ISO labels (e.g. unit-test fixtures "t0", "h0").
            times.append(tm)
            temps.append(temp)
            continue
        if dt.tzinfo is not None:
            if offset_sec is not None:
                dt = (dt.astimezone(timezone.utc) + timedelta(seconds=offset_sec)).replace(tzinfo=None)
            else:
                dt = dt.replace(tzinfo=None)
        if dt >= cutoff:
            times.append(tm)
            temps.append(temp)
    return replace(forecast, times=times, temps_c=temps)


def parse_open_meteo(payload: dict, upcoming_only: bool = True, now: datetime | None = None) -> Forecast:
    hourly = payload.get("hourly") or {}
    times, temps = hourly.get("time"), hourly.get("temperature_2m")
    if not times or temps is None or len(times) != len(temps):
        raise ValueError("Unexpected Open-Meteo response: missing hourly temperature_2m")
    extra: dict = {}
    if payload.get("utc_offset_seconds") is not None:
        extra["utc_offset_seconds"] = int(payload["utc_offset_seconds"])
    if payload.get("timezone"):
        extra["timezone"] = payload["timezone"]
    forecast = Forecast(times=list(times), temps_c=list(temps), extra=extra)
    if upcoming_only:
        forecast = filter_upcoming(forecast, now=now)
    return forecast


def get_forecast(
    lat: float,
    lon: float,
    days: int = 3,
    timeout: int = 10,
    http_get=requests.get,
    upcoming_only: bool = True,
    now: datetime | None = None,
) -> Forecast:
    """Real forecast of upcoming hourly air temperature (2 m). Raises on network/HTTP errors."""
    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "temperature_2m",
        "forecast_days": days,
        "forecast_hours": days * 24,
        "past_hours": 0,
        "timezone": "auto",
    }
    resp = http_get(OPEN_METEO_URL, params=params, timeout=timeout)
    resp.raise_for_status()
    return parse_open_meteo(resp.json(), upcoming_only=upcoming_only, now=now)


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
