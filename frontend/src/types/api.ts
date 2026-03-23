export type Interpretation = 'synergistic' | 'additive' | 'antagonistic';

export interface PredictionPayload {
  drug1_id: string;
  drug2_id: string;
  cell_line: string;
}

export interface PredictionResponse {
  score: number;
  combo_score?: number;
  prediction?: number;
  interpretation: Interpretation;
  drug1_id: string;
  drug2_id: string;
  cell_line: string;
  model_used: string;
}

export interface FeatureContribution {
  feature: string;
  label?: string;
  short_label?: string;
  group?: string;
  value: number;
  abs_value?: number;
  direction?: 'up' | 'down' | 'neutral';
  impact_text?: string;
  feature_value?: number;
}

export interface GroupedContribution {
  group: string;
  positive_value: number;
  negative_value: number;
  net_value: number;
  abs_value: number;
  feature_count: number;
  top_feature?: FeatureContribution;
}

export interface ExplanationSummary {
  headline: string;
  interpretation: string;
  bullets: string[];
}

export interface ExplanationResponse {
  top_features: FeatureContribution[];
  grouped_contributions: GroupedContribution[];
  summary?: ExplanationSummary;
  base_value: number;
  prediction: number;
  positive_total?: number;
  negative_total?: number;
  explanation_method: 'shap' | 'feature_importance_fallback' | 'raw_value_fallback';
}

export interface BatchResult {
  source_row: number;
  drug1_id: string;
  drug2_id: string;
  cell_line: string;
  score: number;
  interpretation: Interpretation;
  explanation_summary?: string;
  top_feature_1?: string;
  top_feature_2?: string;
  top_feature_3?: string;
  error?: string;
}

export interface BatchResponse {
  results: BatchResult[];
  total: number;
  failed: number;
  count?: number;
  download_csv: string;
}

export interface Drug {
  id: string;
  name: string;
}

export interface DrugsResponse {
  drugs: Drug[];
}

export interface CellLinesResponse {
  cell_lines: string[];
}

export interface GlobalExplainResponse {
  top_features: FeatureContribution[];
  grouped_contributions: GroupedContribution[];
  burnup?: Array<{ index: number; value: number }>;
  burndown?: Array<{ index: number; value: number }>;
  summary?: {
    headline?: string;
    bullets?: string[];
  };
}

export interface ApiEnvelope<T> {
  status?: string;
  message?: string;
  data: T;
}
