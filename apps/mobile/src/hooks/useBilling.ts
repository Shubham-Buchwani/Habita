import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export function usePendingInvoices() {
  return useQuery({
    queryKey: ['invoices', 'pending'],
    queryFn: async () => {
      const response = await apiClient.get('/billing/invoices/pending');
      return response.data.data;
    },
  });
}

export function usePaymentHistory() {
  return useQuery({
    queryKey: ['payments', 'history'],
    queryFn: async () => {
      const response = await apiClient.get('/billing/payments/history');
      return response.data.data;
    },
  });
}

export function useCreatePaymentOrder() {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const response = await apiClient.post('/billing/payments/create-order', { invoiceId });
      return response.data.data;
    },
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
      invoiceId: string;
    }) => {
      const response = await apiClient.post('/billing/payments/verify', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices', 'pending'] });
      queryClient.invalidateQueries({ queryKey: ['payments', 'history'] });
    },
  });
}
