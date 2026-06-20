import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';
import { CreateComplaintDto } from '@societyos/shared-types';

export function useComplaints() {
  return useQuery({
    queryKey: ['complaints'],
    queryFn: async () => {
      const response = await apiClient.get('/complaints');
      return response.data.data;
    },
  });
}

export function useComplaint(id: string) {
  return useQuery({
    queryKey: ['complaint', id],
    queryFn: async () => {
      const response = await apiClient.get(`/complaints/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateComplaintDto) => {
      const response = await apiClient.post('/complaints', data);
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
    },
  });
}
