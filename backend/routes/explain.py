from flask import Blueprint, jsonify, request

from services.explainer import explain_prediction
from utils.helpers import (
    error_response,
    get_required_string,
    log_error,
    log_info,
    require_json_body,
    success_response,
)

explain_bp = Blueprint("explain", __name__)


@explain_bp.post("/explain")
def explain():
    try:
        log_info("API call received: /explain")
        data = require_json_body(request.get_json(silent=True))
        drug1_id = get_required_string(data, "drug1_id")
        drug2_id = get_required_string(data, "drug2_id")
        cell_line = get_required_string(data, "cell_line")

        result = explain_prediction(drug1_id, drug2_id, cell_line)
        return jsonify(success_response(result)), 200
    except ValueError as error:
        log_error(f"/explain validation error: {error}")
        return jsonify(error_response(str(error), code=400)), 400
    except Exception as error:
        log_error(f"/explain server error: {error}")
        return jsonify(error_response(str(error), code=500)), 500
