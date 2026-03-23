import numpy as np
import pandas as pd
import shap
import shap.explainers._tree as shap_tree

from services.feature_metadata import enrich_feature, group_contributions, generate_summary
from services.model_loader import load_model
from services.preprocessing import preprocess_input
from utils.helpers import log_error, log_info


def _patch_shap_xgboost_decoder():
    original_decoder = shap_tree.decode_ubjson_buffer

    if getattr(original_decoder, "_synergy_ai_patched", False):
        return

    def patched_decoder(*args, **kwargs):
        decoded = original_decoder(*args, **kwargs)
        learner_model_param = decoded.get("learner", {}).get("learner_model_param", {})
        base_score = learner_model_param.get("base_score")

        if isinstance(base_score, str) and base_score.startswith("[") and base_score.endswith("]"):
            learner_model_param["base_score"] = base_score[1:-1]

        return decoded

    patched_decoder._synergy_ai_patched = True
    shap_tree.decode_ubjson_buffer = patched_decoder


_patch_shap_xgboost_decoder()
_MODEL = load_model("drug_synergy_xgb_model")
_EXPLAINER = shap.TreeExplainer(_MODEL)


def _get_base_value():
    return float(np.asarray(_EXPLAINER.expected_value).reshape(-1)[0])


def _interpret_score(score):
    """Convert numeric score to interpretation category."""
    if score > 10:
        return "synergistic"
    if score < -10:
        return "antagonistic"
    return "additive"


def _explain_with_shap(X, feature_names):
    """
    Generate explanation using SHAP TreeExplainer.
    Returns enriched features, grouped contributions, summary, and metadata.
    """
    log_info("Generating explanation using SHAP TreeExplainer")
    
    shap_values = _EXPLAINER.shap_values(X)
    values = np.asarray(shap_values)[0]
    
    base_value = _get_base_value()
    prediction = float(np.sum(values) + base_value)
    interpretation = _interpret_score(prediction)
    
    # Enrich features with metadata
    enriched_features = []
    for feature_name, shap_value in zip(feature_names, values):
        feature_value = X[str(feature_name)].iloc[0] if str(feature_name) in X.columns else None
        enriched = enrich_feature(str(feature_name), float(shap_value), feature_value)
        enriched_features.append(enriched)
    
    # Sort by absolute value
    enriched_features.sort(key=lambda x: x["abs_value"], reverse=True)
    top_features = enriched_features[:15]
    
    # Group contributions by category
    grouped = group_contributions(enriched_features)
    
    # Generate summary
    summary = generate_summary(prediction, grouped, base_value, interpretation)
    
    # Calculate totals
    positive_total = sum(f["value"] for f in enriched_features if f["value"] > 0)
    negative_total = sum(f["value"] for f in enriched_features if f["value"] < 0)
    
    return {
        "top_features": top_features,
        "grouped_contributions": grouped,
        "summary": summary,
        "base_value": float(base_value),
        "prediction": float(prediction),
        "positive_total": float(positive_total),
        "negative_total": float(negative_total),
        "explanation_method": "shap",
    }


def _explain_with_fallback(X, feature_names, base_value):
    """
    Fallback explanation using feature importances or raw values.
    Used when SHAP fails.
    """
    log_info("Generating explanation using fallback method (feature importance)")
    
    # Try to get feature importances from XGBoost model
    try:
        importances = _MODEL.feature_importances_
        method = "feature_importance_fallback"
    except (AttributeError, Exception):
        # Fall back to treating feature values as importance
        importances = np.abs(X.iloc[0].values)
        method = "raw_value_fallback"
    
    # Create enriched features from importances
    enriched_features = []
    for feature_name, importance in zip(feature_names, importances):
        # For fallback, use importance as a proxy for SHAP value
        # Scale by feature value to make it somewhat meaningful
        feature_value = X[str(feature_name)].iloc[0] if str(feature_name) in X.columns else 0
        shap_proxy = float(importance) * (1 if feature_value >= 0 else -1)
        
        enriched = enrich_feature(str(feature_name), shap_proxy, feature_value)
        enriched_features.append(enriched)
    
    # Sort by absolute value
    enriched_features.sort(key=lambda x: x["abs_value"], reverse=True)
    top_features = enriched_features[:15]
    
    # Calculate prediction (use base value + sum of top features as proxy)
    prediction = base_value + sum(f["value"] for f in top_features)
    interpretation = _interpret_score(prediction)
    
    # Group contributions
    grouped = group_contributions(enriched_features)
    
    # Generate summary
    summary = generate_summary(prediction, grouped, base_value, interpretation)
    
    # Calculate totals
    positive_total = sum(f["value"] for f in enriched_features if f["value"] > 0)
    negative_total = sum(f["value"] for f in enriched_features if f["value"] < 0)
    
    return {
        "top_features": top_features,
        "grouped_contributions": grouped,
        "summary": summary,
        "base_value": float(base_value),
        "prediction": float(prediction),
        "positive_total": float(positive_total),
        "negative_total": float(negative_total),
        "explanation_method": method,
    }


def explain_prediction(drug1_id, drug2_id, cell_line):
    log_info(
        f"Generating explanation for drug1_id={drug1_id}, drug2_id={drug2_id}, cell_line={cell_line}"
    )
    X = preprocess_input(drug1_id, drug2_id, cell_line)
    feature_names = pd.Index(X.columns)
    base_value = _get_base_value()
    
    try:
        result = _explain_with_shap(X, feature_names)
        log_info("Explanation generated successfully using SHAP")
        return result
    except Exception as shap_error:
        log_error(
            f"SHAP explanation failed for drug1_id={drug1_id}, drug2_id={drug2_id}, "
            f"cell_line={cell_line}: {shap_error}. Falling back to feature importance."
        )
        try:
            result = _explain_with_fallback(X, feature_names, base_value)
            log_info("Explanation generated successfully using fallback method")
            return result
        except Exception as fallback_error:
            log_error(
                f"Fallback explanation also failed for drug1_id={drug1_id}, drug2_id={drug2_id}, "
                f"cell_line={cell_line}: {fallback_error}"
            )
            raise Exception(
                f"Explanation generation failed: {shap_error}. Fallback also failed: {fallback_error}"
            ) from fallback_error
