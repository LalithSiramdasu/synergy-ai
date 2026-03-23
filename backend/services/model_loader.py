import os

import joblib

from utils.helpers import log_info


_MODEL_CACHE = {}


def load_model(model_name: str):
    if model_name in _MODEL_CACHE:
        log_info(f"Using cached model: {model_name}")
        return _MODEL_CACHE[model_name]

    current_dir = os.path.dirname(__file__)
    backend_dir = os.path.dirname(current_dir)
    model_path = os.path.join(backend_dir, "models", f"{model_name}.pkl")

    if not os.path.exists(model_path):
        raise Exception(f"Model '{model_name}' not found in models directory")

    log_info(f"Loading model from disk: {model_name}")
    model = joblib.load(model_path)
    _MODEL_CACHE[model_name] = model
    return model


def preload_models():
    load_model("drug_synergy_small_model")
    load_model("drug_synergy_xgb_model")
