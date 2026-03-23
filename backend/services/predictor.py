import numpy as np

from services.model_loader import load_model
from services.preprocessing import preprocess_input
from utils.helpers import log_error, log_info


PRIMARY_MODEL_NAME = "drug_synergy_xgb_model"
FALLBACK_MODEL_NAME = "drug_synergy_small_model"


def _interpret_score(score):
    if score > 10:
        return "synergistic"
    if score < -10:
        return "antagonistic"
    return "additive"


def _resolve_predictor(model_artifact, model_name):
    if hasattr(model_artifact, "predict"):
        return model_artifact

    if isinstance(model_artifact, dict) and hasattr(model_artifact.get("pipeline"), "predict"):
        return model_artifact["pipeline"]

    raise Exception(f"Loaded model '{model_name}' is not a valid predictor")


def _prepare_model_input(model_artifact, features, model_name):
    if isinstance(model_artifact, dict) and "features" in model_artifact:
        required_features = model_artifact["features"]
        missing_features = [
            feature_name for feature_name in required_features if feature_name not in features.columns
        ]
        if missing_features:
            raise Exception(
                f"Preprocessed features for '{model_name}' are missing required columns: "
                f"{missing_features}"
            )
        return features.loc[:, required_features]

    return features


def _predict_with_model(model_name, features):
    model_artifact = load_model(model_name)
    model = _resolve_predictor(model_artifact, model_name)
    model_input = _prepare_model_input(model_artifact, features, model_name)
    prediction = model.predict(model_input)
    score = float(np.asarray(prediction).ravel()[0])
    return score


def predict_synergy(drug1_id, drug2_id, cell_line):
    log_info(
        f"Running prediction for drug1_id={drug1_id}, drug2_id={drug2_id}, cell_line={cell_line}"
    )
    features = preprocess_input(drug1_id, drug2_id, cell_line)

    try:
        score = _predict_with_model(PRIMARY_MODEL_NAME, features)
        model_name_used = PRIMARY_MODEL_NAME
        log_info(f"Prediction completed using model: {model_name_used}")
    except Exception:
        log_error(f"Primary model failed for drug1_id={drug1_id}, drug2_id={drug2_id}")
        try:
            score = _predict_with_model(FALLBACK_MODEL_NAME, features)
            model_name_used = FALLBACK_MODEL_NAME
            log_info(f"Prediction completed using model: {model_name_used}")
        except Exception as fallback_error:
            log_error(
                f"Prediction failed for both models on drug1_id={drug1_id}, "
                f"drug2_id={drug2_id}, cell_line={cell_line}: {fallback_error}"
            )
            raise Exception(
                "Prediction failed for both primary and fallback models: "
                f"{fallback_error}"
            ) from fallback_error

    return {
        "drug1_id": drug1_id,
        "drug2_id": drug2_id,
        "cell_line": cell_line,
        "score": score,
        "interpretation": _interpret_score(score),
        "model_used": model_name_used,
    }
