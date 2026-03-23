"""
Feature metadata and enrichment for human-readable explanations.
Maps raw SHAP feature names to readable labels, groups, and descriptions.
"""

import re


# Feature group definitions by prefix patterns
FEATURE_GROUPS = {
    "Drug Structure Fingerprints": {
        "pattern": r"^DD_maccs_",
        "description": "Drug structural fingerprint bits (MACCS keys)"
    },
    "Drug Toxicity Signatures": {
        "pattern": r"^DD_tox_",
        "description": "Drug toxicity and safety signatures"
    },
    "Drug-Pair Pathways": {
        "pattern": r"^DDP_",
        "description": "Drug combination pathway interactions"
    },
    "Cell CNV": {
        "pattern": r"^cnv_",
        "description": "Cell line copy number variation signals"
    },
    "Cell Gene Expression": {
        "pattern": r"^exp_",
        "description": "Cell line gene expression markers"
    },
    "Cell Methylation": {
        "pattern": r"^methy_",
        "description": "Cell line DNA methylation patterns"
    },
    "Cell Mutations": {
        "pattern": r"^mut_",
        "description": "Cell line mutation-derived signals"
    },
    "Cell RNAi Response": {
        "pattern": r"^RNAi_",
        "description": "Cell line RNAi screening response pathways"
    },
    "Cell Baseline Sensitivity": {
        "pattern": r"^cut4$",
        "description": "Cell line baseline drug sensitivity marker"
    },
    "Drug IDs": {
        "pattern": r"^drug[12]$",
        "description": "Drug identifier codes"
    },
}


def _get_group_for_feature(feature_name):
    """
    Determine the group name for a given feature.
    Returns the group name or 'Other' if no match.
    """
    for group_name, group_config in FEATURE_GROUPS.items():
        if re.match(group_config["pattern"], feature_name):
            return group_name
    return "Other"


def _get_short_label(feature_name, group_name):
    """
    Generate a short human-readable label for a feature.
    """
    if group_name == "Drug Structure Fingerprints":
        match = re.search(r"DD_maccs_(\d+)", feature_name)
        if match:
            return f"Fingerprint bit {match.group(1)}"
    
    if group_name == "Drug Toxicity Signatures":
        return feature_name.replace("DD_tox_", "Toxicity ").title()
    
    if group_name == "Drug-Pair Pathways":
        return feature_name.replace("DDP_", "").title()
    
    if group_name in ["Cell CNV", "Cell Gene Expression", "Cell Methylation", "Cell Mutations", "Cell RNAi Response"]:
        # Remove prefix and capitalize
        prefix = group_name.split()[1].lower() + "_"
        if group_name == "Cell Gene Expression":
            prefix = "exp_"
        elif group_name == "Cell Methylation":
            prefix = "methy_"
        elif group_name == "Cell Mutations":
            prefix = "mut_"
        elif group_name == "Cell RNAi Response":
            prefix = "RNAi_"
        elif group_name == "Cell CNV":
            prefix = "cnv_"
        
        return feature_name.replace(prefix, "").title()
    
    if group_name == "Cell Baseline Sensitivity":
        return "Baseline Sensitivity"
    
    if group_name == "Drug IDs":
        return feature_name.upper()
    
    return feature_name


def enrich_feature(feature_name, shap_value, feature_value=None):
    """
    Enrich a feature with metadata for display and explanation.
    
    Args:
        feature_name (str): Raw feature name from model
        shap_value (float): SHAP contribution value
        feature_value (float, optional): Original feature value from input
    
    Returns:
        dict: Enriched feature with label, group, direction, impact text, etc.
    """
    group = _get_group_for_feature(feature_name)
    short_label = _get_short_label(feature_name, group)
    
    # Determine direction (up/down/neutral)
    abs_value = abs(shap_value)
    if abs_value < 0.001:
        direction = "neutral"
        impact_text = "Has minimal impact"
    elif shap_value > 0:
        direction = "up"
        impact_text = "Pushes the score upward"
    else:
        direction = "down"
        impact_text = "Pushes the score downward"
    
    return {
        "feature": feature_name,
        "label": short_label,
        "short_label": short_label,
        "group": group,
        "value": float(shap_value),
        "abs_value": float(abs_value),
        "direction": direction,
        "impact_text": impact_text,
        "feature_value": float(feature_value) if feature_value is not None else None,
    }


def group_contributions(enriched_features):
    """
    Aggregate enriched features by group.
    
    Args:
        enriched_features (list): List of dicts from enrich_feature()
    
    Returns:
        list: Grouped contributions with aggregated statistics
    """
    # Initialize groups
    groups_map = {}
    for group_name, group_config in FEATURE_GROUPS.items():
        groups_map[group_name] = {
            "group": group_name,
            "positive_value": 0.0,
            "negative_value": 0.0,
            "abs_value": 0.0,
            "feature_count": 0,
            "top_feature": None,
        }
    
    # Add "Other" group
    groups_map["Other"] = {
        "group": "Other",
        "positive_value": 0.0,
        "negative_value": 0.0,
        "abs_value": 0.0,
        "feature_count": 0,
        "top_feature": None,
    }
    
    # Aggregate contributions
    for feature in enriched_features:
        group = feature["group"]
        if group not in groups_map:
            groups_map[group] = {
                "group": group,
                "positive_value": 0.0,
                "negative_value": 0.0,
                "abs_value": 0.0,
                "feature_count": 0,
                "top_feature": None,
            }
        
        group_entry = groups_map[group]
        
        if feature["value"] > 0:
            group_entry["positive_value"] += feature["value"]
        else:
            group_entry["negative_value"] += feature["value"]
        
        group_entry["abs_value"] += feature["abs_value"]
        group_entry["feature_count"] += 1
        
        # Keep track of top feature (largest absolute value) per group
        if group_entry["top_feature"] is None or feature["abs_value"] > group_entry["top_feature"]["abs_value"]:
            group_entry["top_feature"] = {
                "feature": feature["feature"],
                "value": feature["value"],
                "abs_value": feature["abs_value"],
                "short_label": feature["short_label"],
                "impact_text": feature["impact_text"],
            }
    
    # Calculate net value and filter out empty groups
    result = []
    for group in FEATURE_GROUPS.keys():
        if group in groups_map and groups_map[group]["feature_count"] > 0:
            entry = groups_map[group]
            entry["net_value"] = entry["positive_value"] + entry["negative_value"]
            result.append(entry)
    
    # Add Other if it has entries
    if groups_map["Other"]["feature_count"] > 0:
        entry = groups_map["Other"]
        entry["net_value"] = entry["positive_value"] + entry["negative_value"]
        result.append(entry)
    
    # Sort by absolute value descending
    result.sort(key=lambda x: x["abs_value"], reverse=True)
    
    return result


def generate_summary(prediction, grouped_contributions, base_value, interpretation):
    """
    Generate a human-readable summary of the explanation.
    
    Args:
        prediction (float): The predicted score
        grouped_contributions (list): Output from group_contributions()
        base_value (float): Base/expected value from model
        interpretation (str): One of "synergistic", "additive", "antagonistic"
    
    Returns:
        dict: Summary with headline, interpretation, and bullet points
    """
    # Find dominant positive and negative groups
    positive_groups = [g for g in grouped_contributions if g["net_value"] > 0]
    negative_groups = [g for g in grouped_contributions if g["net_value"] < 0]
    
    positive_groups.sort(key=lambda x: x["net_value"], reverse=True)
    negative_groups.sort(key=lambda x: abs(x["net_value"]), reverse=True)
    
    top_positive = positive_groups[0] if positive_groups else None
    top_negative = negative_groups[0] if negative_groups else None
    
    # Generate headline
    if top_positive and (not top_negative or top_positive["net_value"] > abs(top_negative["net_value"])):
        headline = (
            f"The model predicts a {interpretation.upper()} response. "
            f"{top_positive['group']} contributed most to raising the score."
        )
    elif top_negative:
        headline = (
            f"The model predicts a {interpretation.upper()} response. "
            f"{top_negative['group']} contributed most to lowering the score."
        )
    else:
        headline = f"The model predicts a {interpretation.upper()} response."
    
    # Generate bullets
    bullets = []
    
    if grouped_contributions and grouped_contributions[0]["top_feature"]:
        top_feature = grouped_contributions[0]["top_feature"]
        bullets.append(
            f"Strongest single driver: {top_feature['short_label']} ({top_feature['impact_text'].lower()})."
        )
    
    if top_negative:
        bullets.append(f"Main score-lowering category: {top_negative['group']} ({top_negative['net_value']:.2f}).")
    
    if top_positive:
        bullets.append(f"Main score-raising category: {top_positive['group']} ({top_positive['net_value']:.2f}).")
    
    return {
        "headline": headline,
        "interpretation": interpretation,
        "bullets": bullets,
    }
