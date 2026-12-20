import logging
from uuid import UUID

from backend.services.database import (
    get_farm,
    get_assessments
)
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

        assessments = get_assessments(
            farm_id,
            limit=20
        )

        return success({
            "farm_id": farm_id,
            "count": len(assessments),
            "assessments": assessments
        })

    except Exception:
        logger.exception("Failed to retrieve assessments")
        return error("Internal server error", 500)