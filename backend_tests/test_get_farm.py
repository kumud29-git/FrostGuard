import os
import json
from unittest.mock import patch

os.environ.setdefault("AWS_DEFAULT_REGION", "ap-south-1")
os.environ.setdefault("AWS_ACCESS_KEY_ID", "testing")
os.environ.setdefault("AWS_SECRET_ACCESS_KEY", "testing")
os.environ.setdefault("AWS_SESSION_TOKEN", "testing")
os.environ.setdefault("AWS_EC2_METADATA_DISABLED", "true")

from backend.handlers.get_farm import lambda_handler


FARM_ID = "09ae1b0b-3ebc-43c9-ab19-01cdc65c7047"


@patch("backend.handlers.get_farm.get_farm")
def test_get_farm_success(mock_get_farm):

    mock_get_farm.return_value = {
        "farm_id": FARM_ID,
        "farmer_name": "Demo Farmer",
        "crop": "potato"
    }

    event = {
        "pathParameters": {
            "farm_id": FARM_ID
        }
    }

    result = lambda_handler(event, None)
    body = json.loads(result["body"])

    assert result["statusCode"] == 200
    assert body["success"] is True
    assert body["data"]["farm_id"] == FARM_ID

    mock_get_farm.assert_called_once_with(FARM_ID)


@patch("backend.handlers.get_farm.get_farm")
def test_farm_not_found(mock_get_farm):

    mock_get_farm.return_value = None

    event = {
        "pathParameters": {
            "farm_id": FARM_ID
        }
    }

    result = lambda_handler(event, None)

    assert result["statusCode"] == 404


@patch("backend.handlers.get_farm.get_farm")
def test_missing_farm_id(mock_get_farm):

    result = lambda_handler({}, None)

    assert result["statusCode"] == 400
    mock_get_farm.assert_not_called()


@patch("backend.handlers.get_farm.get_farm")
def test_invalid_farm_id(mock_get_farm):

    event = {
        "pathParameters": {
            "farm_id": "invalid-id"
        }
    }

    result = lambda_handler(event, None)

    assert result["statusCode"] == 400
    mock_get_farm.assert_not_called()


@patch("backend.handlers.get_farm.get_farm")
def test_database_failure(mock_get_farm):

    mock_get_farm.side_effect = Exception("Database error")

    event = {
        "pathParameters": {
            "farm_id": FARM_ID
        }
    }

    result = lambda_handler(event, None)

    assert result["statusCode"] == 500