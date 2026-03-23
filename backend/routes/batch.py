import os
import tempfile

from flask import Blueprint, jsonify, request

from services.batch_predictor import run_batch_prediction
from utils.helpers import error_response, log_error, log_info, success_response

batch_bp = Blueprint("batch", __name__)


@batch_bp.route("/batch_predict", methods=["POST"])
def batch():
    temp_file_path = None

    try:
        log_info("API call received: /batch_predict")
        if "file" not in request.files:
            return jsonify(error_response("No file uploaded", code=400)), 400

        file = request.files["file"]

        if not file.filename or not file.filename.lower().endswith(".csv"):
            return jsonify(error_response("Only CSV files are allowed", code=400)), 400

        with tempfile.NamedTemporaryFile(delete=False, suffix=".csv") as temp_file:
            temp_file_path = temp_file.name

        file.save(temp_file_path)
        batch_result = run_batch_prediction(temp_file_path, include_explain=True)

        return jsonify(success_response({
            "results": batch_result["results"],
            "count": batch_result["total"],
            "total": batch_result["total"],
            "failed": batch_result["failed"],
            "download_csv": batch_result["download_csv"],
        })), 200
    except ValueError as error:
        log_error(f"/batch_predict validation error: {error}")
        return jsonify(error_response(str(error), code=400)), 400
    except Exception as error:
        log_error(f"/batch_predict server error: {error}")
        return jsonify(error_response(str(error), code=500)), 500
    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)
