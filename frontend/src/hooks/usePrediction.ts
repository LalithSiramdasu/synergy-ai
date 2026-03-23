import { useMutation } from '@tanstack/react-query';
import type { PredictionPayload } from '../types/api';
import { api } from '../services/api';

export const usePrediction = () => {
  return useMutation({
    mutationFn: (payload: PredictionPayload) => api.predict(payload)
  });
};
