import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export default function ComplaintsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminComplaints'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/complaints');
      return response.data.data;
    }
  });

  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">Complaints</h1>
        <p className="page-subtitle">Manage and resolve resident issues.</p>
      </header>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {isLoading ? (
          <p style={{ padding: 24 }}>Loading complaints...</p>
        ) : (
          <table className="table-container">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Category</th>
                <th>Description</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.id}</td>
                  <td>{item.category}</td>
                  <td>{item.description}</td>
                  <td>
                    <span className={`badge ${item.urgency === 'High' ? 'error' : 'warning'}`}>
                      {item.urgency}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
