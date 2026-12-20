import json
from datetime import datetime, timezone
from uuid import uuid4

from brain.knowledge import load_cards
from brain.llm import BedrockLLM
from brain.risk import (
    DEFAULT_THRESHOLDS,
    DEMO_THRESHOLDS,
    load_thresholds
)
from brain.weather import get_forecast, simulate_to_min
from brain.workflow import run_assessment

from backend.services.database import save_assessment


def utc_now():
    return datetime.now(timezone.utc).isoformat()


def perform_assessment(
    farm,
    simulated_min=None,
    trigger_type="manual"
):

    simulated = simulated_min is not None
    events = []

    events.append({
        "step": "load_farm",
        "status": "succeeded",
        "time": utc_now(),
        "detail": "Farm profile retrieved from DynamoDB"
    })

    # Retrieve live weather
    forecast = get_forecast(
        float(farm["latitude"]),
        float(farm["longitude"])
    )

    events.append({
        "step": "fetch_weather",
        "status": "succeeded",
        "time": utc_now(),
        "detail": f"Retrieved {len(forecast.times)} hourly forecasts"
    })

    # Apply simulation only when explicitly requested
    if simulated:
        forecast = simulate_to_min(
            forecast,
            simulated_min
        )

        events.append({
            "step": "simulate_weather",
            "status": "succeeded",
            "time": utc_now(),
            "detail": f"Simulated minimum temperature: {simulated_min} C"
        })

    # Never silently use demo thresholds for live assessments
    threshold_file = (
        DEMO_THRESHOLDS if simulated
        else DEFAULT_THRESHOLDS
    )

    thresholds = load_thresholds(threshold_file)
    cards = load_cards()

    # Provide farm-specific context to the AI
    farmer_notes = json.dumps({
        "location": farm.get("location"),
        "irrigation_available": farm.get(
            "irrigation_available", False
        ),
        "available_resources": farm.get(
            "available_resources", []
        ),
        "language": farm.get("language", "English")
    }, ensure_ascii=False)

    result = run_assessment(
        farm={
            "farm_id": farm["farm_id"],
            "crop": farm["crop"],
            "growth_stage": farm.get("growth_stage")
        },
        forecast=forecast,
        thresholds=thresholds,
        cards=cards,
        llm=BedrockLLM(),
        farmer_notes=farmer_notes
    ).to_dict()

    events.extend(result["events"])

    timestamp = utc_now()

    assessment = {
        "farm_id": farm["farm_id"],
        "assessment_id": f"{timestamp}#{uuid4()}",
        "created_at": timestamp,
        "risk_level": result["plan"]["risk_level"],
        "threshold_status": result["plan"]["threshold_status"],
        "simulated": simulated,
       "trigger_type": (
         "simulation" if simulated else trigger_type
        ),
        "plan": result["plan"],
        "events": events,
        "forecast": forecast.to_dict()
    }

    save_assessment(assessment)

    return assessment