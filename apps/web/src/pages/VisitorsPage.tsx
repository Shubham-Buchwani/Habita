import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { apiClient } from '../lib/api-client';

export default function VisitorsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminVisitors'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/visitors');
      return response.data.data;
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Visitors</h1>
        <p className="page-subtitle">Monitor society entry and exit logs.</p>
      </header>

      {isLoading ? (
        <p>Loading visitors data...</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(99, 102, 241, 0.2)', borderRadius: '12px' }}>
                <Users size={24} color="#6366F1" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Inside Premises</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{data?.insideCount || 0}</p>
              </div>
            </div>
            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px' }}>
                <Users size={24} color="#10B981" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Expected Today</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{data?.expectedCount || 0}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table-container">
              <thead>
                <tr>
                  <th>Visitor Name</th>
                  <th>Host Flat</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {data?.visitors?.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                      No visitors expected or logged today.
                    </td>
                  </tr>
                ) : (
                  data?.visitors?.map((visitor: any) => (
                    <tr key={visitor.id}>
                      <td style={{ fontWeight: 600 }}>{visitor.name}</td>
                      <td>{visitor.flat}</td>
                      <td style={{ textTransform: 'capitalize' }}>{visitor.purpose}</td>
                      <td>
                        <span className={`badge ${visitor.status === 'Inside' ? 'warning' : visitor.status === 'Expected' ? 'success' : 'error'}`}>
                          {visitor.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(visitor.time).toLocaleTimeString()}</td>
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
