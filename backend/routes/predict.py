from flask import Blueprint, jsonify, request

from services.predictor import predict_synergy
from services.preprocessing import get_all_drugs, get_all_cell_lines
from utils.helpers import (
    error_response,
    get_required_string,
    log_error,
    log_info,
    require_json_body,
    success_response,
)

predict_bp = Blueprint("predict", __name__)


@predict_bp.post("/predict")
def predict():
    try:
        log_info("API call received: /predict")
        data = require_json_body(request.get_json(silent=True))
        drug1_id = get_required_string(data, "drug1_id")
        drug2_id = get_required_string(data, "drug2_id")
        cell_line = get_required_string(data, "cell_line")

        result = predict_synergy(drug1_id, drug2_id, cell_line)
        return jsonify(success_response(result)), 200
    except ValueError as error:
        log_error(f"/predict validation error: {error}")
        return jsonify(error_response(str(error), code=400)), 400
    except Exception as error:
        log_error(f"/predict server error: {error}")
        return jsonify(error_response(str(error), code=500)), 500


@predict_bp.get("/api/drugs")
def get_drugs():
    """
    Get list of available drugs for autocomplete.
    Supports optional 'search' query parameter for filtering.
    """
    try:
        log_info("API call received: /api/drugs")
        search_query = request.args.get("search", "").lower().strip()
        
        drugs = get_all_drugs()
        
        if search_query:
            # Simple case-insensitive filtering on id and name
            drugs = [
                drug for drug in drugs
                if search_query in drug["id"].lower() or search_query in drug["name"].lower()
            ]
        
        return jsonify(success_response({"drugs": drugs})), 200
    except Exception as error:
        log_error(f"/api/drugs server error: {error}")
        return jsonify(error_response(str(error), code=500)), 500


@predict_bp.get("/api/cell_lines")
def get_cell_lines():
    """
    Get list of available cell lines for autocomplete.
    """
    try:
        log_info("API call received: /api/cell_lines")
        cell_lines = get_all_cell_lines()
        return jsonify(success_response({"cell_lines": cell_lines})), 200
    except Exception as error:
        log_error(f"/api/cell_lines server error: {error}")
        return jsonify(error_response(str(error), code=500)), 500
