import pandas as pd
import io

from services.explainer import explain_prediction
from services.predictor import predict_synergy
from utils.helpers import log_error, log_info


REQUIRED_COLUMNS = ["drug1_id", "drug2_id", "cell_line"]


def _normalize_row_value(value, field_name):
    if pd.isna(value):
        raise ValueError(f"{field_name} is missing")

    if hasattr(value, "item") and not isinstance(value, str):
        value = value.item()

    if isinstance(value, float) and value.is_integer():
        value = int(value)

    normalized_value = str(value).strip()
    if not normalized_value:
        raise ValueError(f"{field_name} is missing")

    return normalized_value


def _extract_top_features(explanation_result):
    """Extract top 3 features from explanation result with enriched metadata."""
    top_features = explanation_result.get("top_features", [])[:3]
    feature_dicts = []
    
    for feature in top_features:
        feature_dicts.append({
            "feature": feature.get("feature", ""),
            "label": feature.get("label", ""),
            "short_label": feature.get("short_label", ""),
            "value": feature.get("value", 0),
            "impact_text": feature.get("impact_text", ""),
        })
    
    # Pad to 3 entries if fewer
    while len(feature_dicts) < 3:
        feature_dicts.append({
            "feature": None,
            "label": None,
            "short_label": None,
            "value": None,
            "impact_text": None,
        })
    
    return feature_dicts


def _build_csv_from_results(results, errors):
    """
    Build CSV string from batch prediction results.
    
    Args:
        results (list): List of successful prediction result dicts
        errors (list): List of error dicts
    
    Returns:
        str: CSV formatted output
    """
    output = io.StringIO()
    
    # Define CSV columns
    fieldnames = [
        "source_row",
        "status",
        "drug1_id",
        "drug2_id",
        "cell_line",
        "score",
        "interpretation",
        "explanation_summary",
        "top_feature_1",
        "top_feature_1_label",
        "top_feature_1_value",
        "top_feature_2",
        "top_feature_2_label",
        "top_feature_2_value",
        "top_feature_3",
        "top_feature_3_label",
        "top_feature_3_value",
        "error",
    ]
    
    writer = pd.DataFrame()
    rows = []
    
    for result in results:
        row = {
            "source_row": result.get("source_row"),
            "status": "success",
            "drug1_id": result.get("drug1_id"),
            "drug2_id": result.get("drug2_id"),
            "cell_line": result.get("cell_line"),
            "score": result.get("score"),
            "interpretation": result.get("interpretation"),
            "explanation_summary": result.get("explanation_summary", ""),
            "top_feature_1": result.get("top_feature_1", {}).get("feature") if isinstance(result.get("top_feature_1"), dict) else None,
            "top_feature_1_label": result.get("top_feature_1", {}).get("label") if isinstance(result.get("top_feature_1"), dict) else None,
            "top_feature_1_value": result.get("top_feature_1", {}).get("value") if isinstance(result.get("top_feature_1"), dict) else None,
            "top_feature_2": result.get("top_feature_2", {}).get("feature") if isinstance(result.get("top_feature_2"), dict) else None,
            "top_feature_2_label": result.get("top_feature_2", {}).get("label") if isinstance(result.get("top_feature_2"), dict) else None,
            "top_feature_2_value": result.get("top_feature_2", {}).get("value") if isinstance(result.get("top_feature_2"), dict) else None,
            "top_feature_3": result.get("top_feature_3", {}).get("feature") if isinstance(result.get("top_feature_3"), dict) else None,
            "top_feature_3_label": result.get("top_feature_3", {}).get("label") if isinstance(result.get("top_feature_3"), dict) else None,
            "top_feature_3_value": result.get("top_feature_3", {}).get("value") if isinstance(result.get("top_feature_3"), dict) else None,
            "error": "",
        }
        rows.append(row)
    
    for error_record in errors:
        row = {
            "source_row": error_record.get("source_row"),
            "status": "error",
            "drug1_id": error_record.get("drug1_id"),
            "drug2_id": error_record.get("drug2_id"),
            "cell_line": error_record.get("cell_line"),
            "score": None,
            "interpretation": None,
            "explanation_summary": "",
            "top_feature_1": None,
            "top_feature_1_label": None,
            "top_feature_1_value": None,
            "top_feature_2": None,
            "top_feature_2_label": None,
            "top_feature_2_value": None,
            "top_feature_3": None,
            "top_feature_3_label": None,
            "top_feature_3_value": None,
            "error": error_record.get("error"),
        }
        rows.append(row)
    
    df = pd.DataFrame(rows)
    df.to_csv(output, index=False, columns=fieldnames)
    csv_string = output.getvalue()
    output.close()
    
    return csv_string


def run_batch_prediction(file_path, include_explain=True):
    log_info(f"Starting batch prediction for file: {file_path}, include_explain={include_explain}")
    df = pd.read_csv(file_path)

    missing_columns = [column for column in REQUIRED_COLUMNS if column not in df.columns]
    if missing_columns:
        raise ValueError(f"Missing required columns: {missing_columns}")

    results = []
    errors = []
    row_number = 0

    for idx, row in df.iterrows():
        row_number = idx + 2  # +2 because CSV is 1-indexed and has header
        try:
            row_result = {}
            drug1_id = _normalize_row_value(row["drug1_id"], "drug1_id")
            drug2_id = _normalize_row_value(row["drug2_id"], "drug2_id")
            cell_line = _normalize_row_value(row["cell_line"], "cell_line")

            prediction_result = predict_synergy(drug1_id, drug2_id, cell_line)

            row_result.update(
                {
                    "source_row": row_number,
                    "drug1_id": prediction_result["drug1_id"],
                    "drug2_id": prediction_result["drug2_id"],
                    "cell_line": prediction_result["cell_line"],
                    "score": prediction_result["score"],
                    "interpretation": prediction_result["interpretation"],
                    "explanation_summary": "",
                    "top_feature_1": None,
                    "top_feature_2": None,
                    "top_feature_3": None,
                }
            )

            if include_explain:
                try:
                    explanation_result = explain_prediction(drug1_id, drug2_id, cell_line)
                    
                    # Build explanation summary from summary object
                    summary_obj = explanation_result.get("summary", {})
                    summary_text = summary_obj.get("headline", "")
                    
                    top_feature_list = _extract_top_features(explanation_result)
                    
                    row_result.update(
                        {
                            "explanation_summary": summary_text,
                            "top_feature_1": top_feature_list[0] if top_feature_list[0]["feature"] else None,
                            "top_feature_2": top_feature_list[1] if top_feature_list[1]["feature"] else None,
                            "top_feature_3": top_feature_list[2] if top_feature_list[2]["feature"] else None,
                        }
                    )
                except Exception as explain_error:
                    # Log but don't fail the entire row; continue with prediction only
                    log_error(f"Explanation failed for row {row_number}: {explain_error}")
                    
            results.append(row_result)
        except Exception as error:
            error_record = {
                "source_row": row_number,
                "drug1_id": row.get("drug1_id"),
                "drug2_id": row.get("drug2_id"),
                "cell_line": row.get("cell_line"),
                "error": str(error),
            }
            errors.append(error_record)
            log_error(f"Batch row {row_number} failed: {error_record}")

    log_info(f"Batch prediction completed with {len(results)} successful rows and {len(errors)} errors")
    
    # Build CSV download string
    download_csv = _build_csv_from_results(results, errors)
    
    return {
        "results": results + errors,  # Combine for backward compatibility
        "successful": results,
        "errors": errors,
        "total": len(results) + len(errors),
        "failed": len(errors),
        "download_csv": download_csv,
    }
