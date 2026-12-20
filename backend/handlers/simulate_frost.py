import json
import logging
from uuid import UUID

import requests
from pydantic import BaseModel, Field, ValidationError

from backend.services.database import get_farm
from backend.services.assessment import perform_assessment
from backend.utils.response import success, error

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


class SimulationRequest(BaseModel):
    min_temp_c: float = Field(
        ge=-30,
        le=30,
        allow_inf_nan=False
    )


def lambda_handler(event, context):

    try:
        params = event.get("pathParameters") or {}
        farm_id = params.get("farm_id")

        if not farm_id:
            return error("Farm ID is required", 400)

        try:
            farm_id = str(UUID(farm_id))
        except (ValueError, TypeError):
            return error("Invalid farm ID", 400)

        body = event.get("body")

        if not body:
            return error("Simulation temperature is required", 400)

        if isinstance(body, str):
            body = json.loads(body)

        request = SimulationRequest.model_validate(body)

        farm = get_farm(farm_id)

        if not farm:
            return error("Farm not found", 404)

        assessment = perform_assessment(
            farm,
            simulated_min=request.min_temp_c
        )

        logger.info(
            "Frost simulation completed for farm %s",
            farm_id
        )

        return success(assessment, 201)

    except json.JSONDecodeError:
        return error("Invalid JSON request", 400)

    except ValidationError:
        return error(
            "min_temp_c must be a number between -30 and 30",
            400
        )

    except requests.RequestException:
        logger.exception("Weather service unavailable")
        return error("Weather service unavailable", 502)

    except Exception:
        logger.exception("Simulation failed")
        return error("Simulation could not be completed", 500)