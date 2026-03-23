import { useMutation } from '@tanstack/react-query';
import { api } from '../services/api';

export const useBatchPredict = () => {
  return useMutation({
    mutationFn: ({ file, onProgress }: { file: File; onProgress?: (value: number) => void }) =>
      api.batchPredict(file, onProgress)
  });
};
