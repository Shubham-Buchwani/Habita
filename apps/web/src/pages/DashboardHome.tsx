import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export default function DashboardHome() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/dashboard/metrics');
      return response.data.data;
    },
    retry: false
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">{data?.societyName || 'Society'} Overview</h1>
        <p className="page-subtitle">Welcome back, Admin. Here's what's happening today.</p>
      </header>

      {isLoading ? (
        <p>Loading metrics...</p>
      ) : isError ? (
        <p style={{ color: '#EF4444' }}>Failed to load metrics: {(error as any)?.response?.data?.message || (error as Error).message}</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          <div className="glass-panel stat-card">
            <span className="stat-label">Pending Dues</span>
            <span className="stat-value" style={{ color: 'var(--primary-green)' }}>
              ₹{data?.totalDues?.toLocaleString() || 0}
            </span>
          </div>
          
          <div className="glass-panel stat-card">
            <span className="stat-label">Open Complaints</span>
            <span className="stat-value" style={{ color: '#EAB308' }}>
              {data?.openComplaints}
            </span>
          </div>

          <div className="glass-panel stat-card">
            <span className="stat-label">Active Notices</span>
            <span className="stat-value">
              {data?.activeNotices}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
