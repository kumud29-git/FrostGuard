import os
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key


dynamodb = boto3.resource("dynamodb")


def get_farms_table():
    return dynamodb.Table(os.environ["FARMS_TABLE"])


def get_assessments_table():
    return dynamodb.Table(os.environ["ASSESSMENTS_TABLE"])


def to_dynamodb(value):
    """Convert Python floats to DynamoDB-compatible Decimal values."""

    if isinstance(value, float):
        return Decimal(str(value))

    if isinstance(value, dict):
        return {
            key: to_dynamodb(val)
            for key, val in value.items()
        }

    if isinstance(value, list):
        return [to_dynamodb(item) for item in value]

    return value


def create_farm(farm):
    get_farms_table().put_item(
        Item=to_dynamodb(farm),
        ConditionExpression="attribute_not_exists(farm_id)"
    )

    return farm


def get_farm(farm_id):
    response = get_farms_table().get_item(
        Key={"farm_id": farm_id}
    )

    return response.get("Item")


def save_assessment(assessment):
    get_assessments_table().put_item(
        Item=to_dynamodb(assessment),
        ConditionExpression=(
            "attribute_not_exists(farm_id) AND "
            "attribute_not_exists(assessment_id)"
        )
    )

    return assessment


def get_assessments(farm_id, limit=20):
    response = get_assessments_table().query(
        KeyConditionExpression=Key("farm_id").eq(farm_id),
        ScanIndexForward=False,
        Limit=limit
    )

    return response.get("Items", [])


def get_latest_assessment(farm_id):
    assessments = get_assessments(farm_id, limit=1)

    return assessments[0] if assessments else None
def get_monitoring_farms():
    from boto3.dynamodb.conditions import Attr

    table = get_farms_table()

    params = {
        "FilterExpression": Attr("monitoring_enabled").eq(True)
    }

    farms = []

    while True:
        result = table.scan(**params)

        farms.extend(result.get("Items", []))

        last_key = result.get("LastEvaluatedKey")

        if not last_key:
            break

        params["ExclusiveStartKey"] = last_key

    return farms