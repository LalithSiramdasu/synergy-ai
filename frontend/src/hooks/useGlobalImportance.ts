import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const useGlobalImportance = () => {
  return useQuery({
    queryKey: ['global-explain'],
    queryFn: () => api.globalExplain(),
    retry: false
  });
};
