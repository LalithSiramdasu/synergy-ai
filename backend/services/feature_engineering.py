import pandas as pd


def build_feature_vector(drug1_features, drug2_features, cell_features):
    combined_drug_features = drug1_features.add(drug2_features, fill_value=0)
    interaction_features = drug1_features.subtract(drug2_features, fill_value=0)

    feature_vector = pd.concat(
        [
            combined_drug_features,
            cell_features,
            interaction_features.rename(lambda name: f"interaction_diff_{name}"),
        ]
    )

    return feature_vector
