import os

import joblib
import pandas as pd

from services.feature_engineering import build_feature_vector


_CURRENT_DIR = os.path.dirname(__file__)
_BACKEND_DIR = os.path.dirname(_CURRENT_DIR)
_LOOKUP_DIR = os.path.join(_BACKEND_DIR, "data", "lookups")
_MODEL_DIR = os.path.join(_BACKEND_DIR, "models")


def _resolve_file(preferred_path, fallback_path):
    if os.path.exists(preferred_path):
        return preferred_path
    if os.path.exists(fallback_path):
        return fallback_path
    raise Exception(f"Required file not found: {os.path.basename(preferred_path)}")


_DRUG_LOOKUP_PATH = _resolve_file(
    os.path.join(_LOOKUP_DIR, "drug_fingerprints_lookup.csv"),
    os.path.join(_MODEL_DIR, "drug_fingerprints_lookup.csv"),
)
_CELL_LINE_LOOKUP_PATH = _resolve_file(
    os.path.join(_LOOKUP_DIR, "cell_line_features_lookup.csv"),
    os.path.join(_MODEL_DIR, "cell_line_features_lookup.csv"),
)
_FEATURE_COLUMNS_PATH = _resolve_file(
    os.path.join(_BACKEND_DIR, "feature_columns.pkl"),
    os.path.join(_MODEL_DIR, "feature_columns.pkl"),
)

_DRUG_LOOKUP = pd.read_csv(_DRUG_LOOKUP_PATH)
_CELL_LINE_LOOKUP = pd.read_csv(_CELL_LINE_LOOKUP_PATH)
_FEATURE_COLUMNS = joblib.load(_FEATURE_COLUMNS_PATH)

_DRUG_ID_COLUMN = "drug_id"
_CELL_LINE_COLUMN = "cell line"
_CELL_LINE_EXCLUDED_COLUMNS = {_CELL_LINE_COLUMN, "drug_combination"}

_DRUG_LOOKUP[_DRUG_ID_COLUMN] = _DRUG_LOOKUP[_DRUG_ID_COLUMN].astype(str).str.strip()
_CELL_LINE_LOOKUP[_CELL_LINE_COLUMN] = _CELL_LINE_LOOKUP[_CELL_LINE_COLUMN].astype(str).str.strip()

_DRUG_LOOKUP = _DRUG_LOOKUP.set_index(_DRUG_ID_COLUMN, drop=False)
_CELL_LINE_LOOKUP = _CELL_LINE_LOOKUP.set_index(_CELL_LINE_COLUMN, drop=False)

_DRUG_FEATURE_COLUMNS = [
    column for column in _DRUG_LOOKUP.columns if column != _DRUG_ID_COLUMN
]
_CELL_FEATURE_COLUMNS = [
    column for column in _CELL_LINE_LOOKUP.columns if column not in _CELL_LINE_EXCLUDED_COLUMNS
]


def _normalize_required_string(value, field_name):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field_name} must be a non-empty string")
    return value.strip()


def _to_numeric_series(row, columns, field_name):
    series = row.loc[columns]
    try:
        return pd.to_numeric(series, errors="raise")
    except Exception as exc:
        raise ValueError(f"{field_name} contains non-numeric feature values") from exc


def _coerce_model_input_value(value):
    numeric_value = pd.to_numeric(value, errors="coerce")
    if pd.isna(numeric_value):
        return value
    return numeric_value.item() if hasattr(numeric_value, "item") else numeric_value


def validate_input(drug1_id, drug2_id, cell_line):
    normalized_drug1_id = _normalize_required_string(drug1_id, "drug1_id")
    normalized_drug2_id = _normalize_required_string(drug2_id, "drug2_id")
    normalized_cell_line = _normalize_required_string(cell_line, "cell_line")

    if normalized_drug1_id not in _DRUG_LOOKUP.index:
        raise ValueError(f"drug1_id '{normalized_drug1_id}' not found in drug lookup")
    if normalized_drug2_id not in _DRUG_LOOKUP.index:
        raise ValueError(f"drug2_id '{normalized_drug2_id}' not found in drug lookup")
    if normalized_cell_line not in _CELL_LINE_LOOKUP.index:
        raise ValueError(f"cell_line '{normalized_cell_line}' not found in cell line lookup")

    return normalized_drug1_id, normalized_drug2_id, normalized_cell_line


def get_drug_features(drug_id):
    normalized_drug_id = _normalize_required_string(drug_id, "drug_id")
    if normalized_drug_id not in _DRUG_LOOKUP.index:
        raise ValueError(f"drug_id '{normalized_drug_id}' not found in drug lookup")

    row = _DRUG_LOOKUP.loc[normalized_drug_id]
    return _to_numeric_series(row, _DRUG_FEATURE_COLUMNS, "Drug lookup")


def get_cell_line_features(cell_line):
    normalized_cell_line = _normalize_required_string(cell_line, "cell_line")
    if normalized_cell_line not in _CELL_LINE_LOOKUP.index:
        raise ValueError(f"cell_line '{normalized_cell_line}' not found in cell line lookup")

    row = _CELL_LINE_LOOKUP.loc[normalized_cell_line]
    return _to_numeric_series(row, _CELL_FEATURE_COLUMNS, "Cell line lookup")


def align_features(feature_vector):
    if isinstance(feature_vector, pd.Series):
        feature_df = feature_vector.to_frame().T
    else:
        feature_df = pd.DataFrame([feature_vector])

    missing_columns = [
        column for column in _FEATURE_COLUMNS if column not in feature_df.columns
    ]
    for column in missing_columns:
        feature_df[column] = 0

    return feature_df.reindex(columns=_FEATURE_COLUMNS, fill_value=0)


def preprocess_input(drug1_id, drug2_id, cell_line):
    normalized_drug1_id, normalized_drug2_id, normalized_cell_line = validate_input(
        drug1_id, drug2_id, cell_line
    )

    drug1_features = get_drug_features(normalized_drug1_id)
    drug2_features = get_drug_features(normalized_drug2_id)
    cell_features = get_cell_line_features(normalized_cell_line)

    feature_vector = build_feature_vector(drug1_features, drug2_features, cell_features)
    feature_vector.loc["drug1"] = _coerce_model_input_value(normalized_drug1_id)
    feature_vector.loc["drug2"] = _coerce_model_input_value(normalized_drug2_id)

    return align_features(feature_vector)


def get_all_drugs():
    """
    Get list of all available drugs for autocomplete.
    
    Returns:
        list: List of dicts with 'id' and optionally other fields
    """
    drugs = []
    for drug_id in _DRUG_LOOKUP.index:
        drugs.append({
            "id": str(drug_id),
            "name": str(drug_id),  # Use ID as name if no separate name field
        })
    return drugs


def get_all_cell_lines():
    """
    Get list of all available cell lines for autocomplete.
    
    Returns:
        list: List of cell line names
    """
    return sorted(_CELL_LINE_LOOKUP.index.tolist())
