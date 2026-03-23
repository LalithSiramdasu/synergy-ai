import logging


logging.basicConfig(level=logging.INFO)
_LOGGER = logging.getLogger("synergy_ai.backend")


def success_response(data, message="success"):
    return {
        "status": "success",
        "message": message,
        "data": data,
    }


def error_response(message, code=400):
    return {
        "status": "error",
        "message": message,
    }


def log_info(message):
    _LOGGER.info(message)


def log_error(message):
    _LOGGER.error(message)


def require_json_body(data):
    if data is None:
        raise ValueError("Missing JSON body")
    return data


def get_required_string(data, field_name):
    if field_name not in data or data.get(field_name) is None:
        raise ValueError(f"Missing {field_name}")

    value = str(data.get(field_name)).strip()
    if not value:
        raise ValueError(f"Invalid {field_name}")

    return value
