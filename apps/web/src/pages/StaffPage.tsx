import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { apiClient } from '../lib/api-client';

export default function StaffPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminStaff'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/staff');
      return response.data.data;
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Staff Management</h1>
        <p className="page-subtitle">Track society staff attendance and roles.</p>
      </header>

      {isLoading ? (
        <p>Loading staff data...</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px' }}>
                <Users size={24} color="#8B5CF6" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Staff Present</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{data?.presentCount || 0} / {data?.totalStaff || 0}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table-container">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Shift Time</th>
                  <th>Status</th>
                  <th>Check-in</th>
                </tr>
              </thead>
              <tbody>
                {data?.staff?.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                      No staff members registered.
                    </td>
                  </tr>
                ) : (
                  data?.staff?.map((s: any) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td style={{ textTransform: 'capitalize' }}>{s.role}</td>
                      <td>{s.shift}</td>
                      <td>
                        <span className={`badge ${s.status === 'Present' ? 'success' : 'error'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{s.checkIn}</td>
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
