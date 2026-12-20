import json
from decimal import Decimal


class DecimalEncoder(json.JSONEncoder):

    def default(self, obj):

        if isinstance(obj, Decimal):
            if obj % 1 == 0:
                return int(obj)

            return float(obj)

        return super().default(obj)


def response(status_code, data):

    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
            "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
        },
        "body": json.dumps(
            data,
            cls=DecimalEncoder,
            ensure_ascii=False
        )
    }


def success(data, status_code=200):

    return response(
        status_code,
        {
            "success": True,
            "data": data
        }
    )


def error(message, status_code=400):

    return response(
        status_code,
        {
            "success": False,
            "message": message
        }
    )