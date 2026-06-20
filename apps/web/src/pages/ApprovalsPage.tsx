import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export default function ApprovalsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['adminApprovals'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/approvals');
      return response.data.data;
    }
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiClient.post(`/admin/approvals/${id}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminApprovals'] });
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Pending Approvals</h1>
        <p className="page-subtitle">Review and approve new residents joining the society.</p>
      </header>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {isLoading ? (
          <p style={{ padding: 24 }}>Loading approvals...</p>
        ) : !data || data.length === 0 ? (
          <p style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
            No pending approvals at the moment.
          </p>
        ) : (
          <table className="table-container">
            <thead>
              <tr>
                <th>Resident Name</th>
                <th>Phone</th>
                <th>Flat Number</th>
                <th>Relationship</th>
                <th>Request Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item: any) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.name}</td>
                  <td>{item.phone}</td>
                  <td>
                    <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                      {item.flat}
                    </span>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{item.relationship}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.date}</td>
                  <td>
                    <button 
                      onClick={() => approveMutation.mutate(item.id)}
                      disabled={approveMutation.isPending}
                      style={{ 
                        backgroundColor: 'var(--primary-green)', 
                        color: 'black', 
                        padding: '6px 16px', 
                        borderRadius: '6px', 
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {approveMutation.isPending ? 'Approving...' : 'Approve'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
