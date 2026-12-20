import logging

from backend.services.database import get_monitoring_farms
from backend.services.assessment import perform_assessment

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


def lambda_handler(event, context):

    farms = get_monitoring_farms()

    summary = {
        "total_farms": len(farms),
        "successful": 0,
        "failed": 0,
        "skipped": 0,
        "results": []
    }

    logger.info(
        "Scheduled monitoring started for %s farms",
        len(farms)
    )

    for farm in farms:

        if context.get_remaining_time_in_millis() < 30000:
            summary["skipped"] = (
                len(farms)
                - summary["successful"]
                - summary["failed"]
            )
            break

        farm_id = farm["farm_id"]

        try:
            assessment = perform_assessment(
                farm,
                trigger_type="scheduled"
            )

            summary["successful"] += 1

            summary["results"].append({
                "farm_id": farm_id,
                "risk_level": assessment["risk_level"],
                "assessment_id": assessment["assessment_id"]
            })

        except Exception:
            summary["failed"] += 1

            logger.exception(
                "Scheduled assessment failed for farm %s",
                farm_id
            )

    logger.info(
        "Monitoring completed: %s",
        summary
    )

    return summary