import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export default function PaymentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminFinancials'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/financial-summary');
      return response.data.data;
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Payments & Financials</h1>
        <p className="page-subtitle">Track society dues and financial health.</p>
      </header>

      {isLoading ? (
        <p>Loading financial data...</p>
      ) : (
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div className="glass-panel" style={{ flex: '1 1 300px' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>Total Outstanding</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--error)' }}>
              ₹{data?.totalPending || 0}
            </p>
          </div>
          
          <div className="glass-panel" style={{ flex: '1 1 300px' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>Total Collected (This Month)</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: 'var(--success)' }}>
              ₹{data?.totalCollected || 0}
            </p>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', marginTop: '24px' }}>
        <table className="table-container">
          <thead>
            <tr>
              <th>Resident</th>
              <th>Flat</th>
              <th>Period</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                Detailed invoice tracking coming soon.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
