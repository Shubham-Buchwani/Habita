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

      {/* AI Complaint Insights */}
      <div style={{ marginTop: '32px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ✨ AI Complaint Insights
        </h2>
        <AIInsightsWidget />
      </div>
    </div>
  );
}

function AIInsightsWidget() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['aiComplaintSummary'],
    queryFn: async () => {
      const response = await apiClient.post('/ai/committee/summarize-complaints');
      return response.data.data;
    },
    retry: false
  });

  if (isLoading) return <div className="glass-panel"><p style={{ color: 'var(--text-muted)' }}>Analyzing active complaints...</p></div>;
  if (isError) return <div className="glass-panel"><p style={{ color: '#EF4444' }}>Failed to generate AI insights.</p></div>;

  return (
    <div className="glass-panel" style={{ backgroundColor: 'rgba(74, 222, 128, 0.05)', border: '1px solid rgba(74, 222, 128, 0.2)' }}>
      <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'rgba(255,255,255,0.9)' }}>{data}</p>
    </div>
  );
}
