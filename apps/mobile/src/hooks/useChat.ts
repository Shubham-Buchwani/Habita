import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export function useChat() {
  return useMutation({
    mutationFn: async ({ message, history }: { message: string, history: any[] }) => {
      const response = await apiClient.post('/ai/chat', { message, history });
      return response.data;
    },
  });
}
