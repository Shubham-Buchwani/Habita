import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export function useNotices() {
  return useQuery({
    queryKey: ['notices'],
    queryFn: async () => {
      const response = await apiClient.get('/notices');
      return response.data.data;
    },
  });
}
