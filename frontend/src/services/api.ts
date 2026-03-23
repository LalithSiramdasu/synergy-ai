import type {
  ApiEnvelope,
  BatchResponse,
  CellLinesResponse,
  DrugsResponse,
  ExplanationResponse,
  GlobalExplainResponse,
  PredictionPayload,
  PredictionResponse
} from '../types/api';
import { http } from './http';

const unwrap = <T>(payload: ApiEnvelope<T> | T): T => {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiEnvelope<T>).data;
  }
  return payload as T;
};

export const api = {
  async getDrugs(search = ''): Promise<DrugsResponse> {
    const response = await http.get<ApiEnvelope<DrugsResponse>>('/api/drugs', {
      params: search ? { search } : undefined
    });
    return unwrap<DrugsResponse>(response.data);
  },

  async getCellLines(): Promise<CellLinesResponse> {
    const response = await http.get<ApiEnvelope<CellLinesResponse>>('/api/cell_lines');
    return unwrap<CellLinesResponse>(response.data);
  },

  async predict(payload: PredictionPayload): Promise<PredictionResponse> {
    const response = await http.post<ApiEnvelope<PredictionResponse>>('/predict', payload);
    const data = unwrap<PredictionResponse>(response.data);
    return {
      ...data,
      score: data.score ?? data.combo_score ?? data.prediction ?? 0
    };
  },

  async explain(payload: PredictionPayload): Promise<ExplanationResponse> {
    const response = await http.post<ApiEnvelope<ExplanationResponse>>('/explain', payload);
    return unwrap<ExplanationResponse>(response.data);
  },

  async batchPredict(file: File, onProgress?: (value: number) => void): Promise<BatchResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await http.post<ApiEnvelope<BatchResponse>>('/batch_predict', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    });
    return unwrap<BatchResponse>(response.data);
  },

  async globalExplain(): Promise<GlobalExplainResponse> {
    const response = await http.get<ApiEnvelope<GlobalExplainResponse> | GlobalExplainResponse>(
      '/api/global_explain'
    );
    return unwrap<GlobalExplainResponse>(response.data);
  }
};
