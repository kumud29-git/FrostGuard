import logging
from uuid import UUID

import requests

from backend.services.database import get_farm
from backend.services.assessment import perform_assessment
from backend.utils.response import success, error

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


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

        farm = get_farm(farm_id)

        if not farm:
            return error("Farm not found", 404)

        assessment = perform_assessment(farm)

        logger.info(
            "Assessment completed for farm %s",
            farm_id
        )

        return success(assessment, 201)

    except requests.RequestException:
        logger.exception("Weather service unavailable")
        return error("Weather service unavailable", 502)

    except Exception:
        logger.exception("Assessment failed")
        return error("Assessment could not be completed", 500)