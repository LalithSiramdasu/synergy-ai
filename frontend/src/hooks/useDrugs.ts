import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const useDrugs = () => {
  return useQuery({
    queryKey: ['drugs'],
    queryFn: () => api.getDrugs(),
    staleTime: 5 * 60 * 1000
  });
};

export const useCellLines = () => {
  return useQuery({
    queryKey: ['cell-lines'],
    queryFn: () => api.getCellLines(),
    staleTime: 10 * 60 * 1000
  });
};
