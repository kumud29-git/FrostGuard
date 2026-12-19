import json
import os
from unittest.mock import patch

os.environ.setdefault("AWS_DEFAULT_REGION", "ap-south-1")
os.environ.setdefault("AWS_ACCESS_KEY_ID", "testing")
os.environ.setdefault("AWS_SECRET_ACCESS_KEY", "testing")
os.environ.setdefault("AWS_SESSION_TOKEN", "testing")
os.environ.setdefault("AWS_EC2_METADATA_DISABLED", "true")

from backend.handlers.register_farm import lambda_handler


def valid_farm():
    return {
        "farmer_name": "Demo Farmer",
        "crop": "Potato",
        "growth_stage": "vegetative",
        "latitude": 30.9,
        "longitude": 75.85,
        "location": "Ludhiana"
    }


@patch("backend.handlers.register_farm.create_farm")
def test_successful_registration(mock_create_farm):

    event = {
        "body": json.dumps(valid_farm())
    }

    result = lambda_handler(event, None)
    body = json.loads(result["body"])

    assert result["statusCode"] == 201
    assert body["success"] is True
    assert body["data"]["crop"] == "potato"
    assert "farm_id" in body["data"]
    assert "created_at" in body["data"]

    mock_create_farm.assert_called_once()


@patch("backend.handlers.register_farm.create_farm")
def test_invalid_latitude(mock_create_farm):

    farm = valid_farm()
    farm["latitude"] = 100

    result = lambda_handler(
        {"body": json.dumps(farm)},
        None
    )

    assert result["statusCode"] == 400

    mock_create_farm.assert_not_called()


def test_invalid_json():

    result = lambda_handler(
        {"body": "invalid-json"},
        None
    )

    assert result["statusCode"] == 400


def test_missing_body():

    result = lambda_handler({}, None)

    assert result["statusCode"] == 400


@patch("backend.handlers.register_farm.create_farm")
def test_database_failure(mock_create_farm):

    mock_create_farm.side_effect = Exception(
        "Database unavailable"
    )

    result = lambda_handler(
        {"body": json.dumps(valid_farm())},
        None
    )

    body = json.loads(result["body"])

    assert result["statusCode"] == 500
    assert body["success"] is False
    assert body["message"] == "Internal server error"