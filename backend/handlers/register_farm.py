import json
import logging
import uuid

from datetime import datetime, timezone

from pydantic import ValidationError

from backend.services.database import create_farm
from backend.utils.validation import FarmRegistration
from backend.utils.response import success, error


logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


def lambda_handler(event, context):

    try:
        body = event.get("body")

        if not body:
            return error("Request body is required", 400)

        if isinstance(body, str):
            body = json.loads(body)

        validated = FarmRegistration.model_validate(body)

        farm = validated.model_dump()

        timestamp = datetime.now(
            timezone.utc
        ).isoformat()

        farm["farm_id"] = str(uuid.uuid4())
        farm["crop"] = farm["crop"].lower()
        farm["created_at"] = timestamp
        farm["updated_at"] = timestamp

        create_farm(farm)

        logger.info(
            "Farm registered successfully: %s",
            farm["farm_id"]
        )

        return success(farm, 201)

    except json.JSONDecodeError:

        return error("Invalid JSON request", 400)

    except ValidationError as exc:

        messages = [
            f"{'.'.join(map(str, item['loc']))}: {item['msg']}"
            for item in exc.errors()
        ]

        return error("; ".join(messages), 400)

    except Exception:

        logger.exception("Farm registration failed")

        return error(
            "Internal server error",
            500
        )