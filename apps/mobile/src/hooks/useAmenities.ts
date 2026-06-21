import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export function useAmenities() {
  return useQuery({
    queryKey: ['amenities'],
    queryFn: async () => {
      const response = await apiClient.get('/amenities');
      return response.data.data;
    },
  });
}

export function useAmenitySlots(amenityId: string, date: string) {
  return useQuery({
    queryKey: ['amenity-slots', amenityId, date],
    queryFn: async () => {
      const response = await apiClient.get(`/amenities/${amenityId}/slots?date=${date}`);
      return response.data.data;
    },
    enabled: !!amenityId && !!date,
  });
}

export function useMyBookings() {
  return useQuery({
    queryKey: ['amenity-bookings'],
    queryFn: async () => {
      const response = await apiClient.get('/amenities/bookings/mine');
      return response.data.data;
    },
  });
}

export function useBookAmenity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { amenityId: string; slotStart: string; slotEnd: string }) => {
      const response = await apiClient.post('/amenities/book', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['amenities'] });
      queryClient.invalidateQueries({ queryKey: ['amenity-slots'] });
      queryClient.invalidateQueries({ queryKey: ['amenity-bookings'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const response = await apiClient.delete(`/amenities/bookings/${bookingId}`);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['amenity-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['amenity-slots'] });
    },
  });
}
