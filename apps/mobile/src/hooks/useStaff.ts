import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export function useStaffList() {
  return useQuery({
    queryKey: ['staff'],
    queryFn: async () => {
      const response = await apiClient.get('/staff');
      return response.data.data;
    },
  });
}

export function useStaffDetail(staffId: string) {
  return useQuery({
    queryKey: ['staff', staffId],
    queryFn: async () => {
      const response = await apiClient.get(`/staff/${staffId}`);
      return response.data.data;
    },
    enabled: !!staffId,
  });
}

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { staffId: string; date: string; status: string; inTime?: string; outTime?: string }) => {
      const { staffId, ...body } = data;
      const response = await apiClient.post(`/staff/${staffId}/attendance`, body);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
    },
  });
}

export function useMonthlyAttendance(staffId: string, year: number, month: number) {
  return useQuery({
    queryKey: ['staff-attendance', staffId, year, month],
    queryFn: async () => {
      const response = await apiClient.get(`/staff/${staffId}/attendance?year=${year}&month=${month}`);
      return response.data.data;
    },
    enabled: !!staffId,
  });
}
