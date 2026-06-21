import { useQuery } from '@tanstack/react-query';
import { Shield, AlertCircle } from 'lucide-react';
import { apiClient } from '../lib/api-client';

export default function SecurityPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminSecurity'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/security');
      return response.data.data;
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Security & SOS</h1>
        <p className="page-subtitle">Monitor security alerts and emergency requests.</p>
      </header>

      {isLoading ? (
        <p>Loading security data...</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.2)', borderRadius: '12px' }}>
                <AlertCircle size={24} color="#EF4444" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Active SOS Alerts</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#EF4444' }}>{data?.activeSosAlerts || 0}</p>
              </div>
            </div>

            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px' }}>
                <Shield size={24} color="#3B82F6" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>On-Duty Guards</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{data?.guardsOnDuty || 0}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table-container">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Flat/Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.alerts?.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                      All clear. No active security alerts.
                    </td>
                  </tr>
                ) : (
                  data?.alerts?.map((alert: any) => (
                    <tr key={alert.id}>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(alert.time).toLocaleTimeString()}</td>
                      <td style={{ fontWeight: 600, color: 'var(--error)' }}>{alert.type}</td>
                      <td>{alert.location}</td>
                      <td>
                        <span className="badge error">
                          {alert.status}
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
