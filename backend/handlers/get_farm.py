import logging
from uuid import UUID

from backend.services.database import get_farm
from backend.utils.response import success, error

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


def lambda_handler(event, context):
    try:
        path_parameters = event.get("pathParameters") or {}
        farm_id = path_parameters.get("farm_id")

        if not farm_id:
            return error("Farm ID is required", 400)

        try:
            farm_id = str(UUID(farm_id))
        except (ValueError, TypeError):
            return error("Invalid farm ID", 400)

        farm = get_farm(farm_id)

        if not farm:
            return error("Farm not found", 404)

        logger.info("Farm retrieved: %s", farm_id)

        return success(farm)

    except Exception:
        logger.exception("Failed to retrieve farm")
        return error("Internal server error", 500)