import { useQuery } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { apiClient } from '../lib/api-client';

export default function AmenitiesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminAmenities'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/amenities');
      return response.data.data;
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Amenities</h1>
        <p className="page-subtitle">Manage facility bookings and schedules.</p>
      </header>

      {isLoading ? (
        <p>Loading amenities data...</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(236, 72, 153, 0.2)', borderRadius: '12px' }}>
                <Calendar size={24} color="#EC4899" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Today's Bookings</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{data?.todaysBookings || 0}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table-container">
              <thead>
                <tr>
                  <th>Amenity</th>
                  <th>Resident</th>
                  <th>Slot Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.bookings?.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                      No amenity bookings for today.
                    </td>
                  </tr>
                ) : (
                  data?.bookings?.map((booking: any) => (
                    <tr key={booking.id}>
                      <td style={{ fontWeight: 600 }}>{booking.amenity}</td>
                      <td>{booking.resident}</td>
                      <td>{booking.time}</td>
                      <td>
                        <span className={`badge ${booking.status === 'confirmed' ? 'success' : 'warning'}`}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
