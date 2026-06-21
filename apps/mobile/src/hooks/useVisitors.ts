import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export function useVisitorPasses() {
  return useQuery({
    queryKey: ['visitors', 'passes'],
    queryFn: async () => {
      const response = await apiClient.get('/visitors/passes');
      return response.data.data;
    },
  });
}

export function useActiveVisitorPasses() {
  return useQuery({
    queryKey: ['visitors', 'passes', 'active'],
    queryFn: async () => {
      const response = await apiClient.get('/visitors/passes/active');
      return response.data.data;
    },
  });
}

export function useCreateVisitorPass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      visitorName: string;
      visitorPhone?: string;
      purpose: string;
      validFrom: string;
      validUntil: string;
      isRecurring?: boolean;
    }) => {
      const response = await apiClient.post('/visitors/passes', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
    },
  });
}

export function useCancelVisitorPass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (passId: string) => {
      const response = await apiClient.patch(`/visitors/passes/${passId}/cancel`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visitors'] });
    },
  });
}
