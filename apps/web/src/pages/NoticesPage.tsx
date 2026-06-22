import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';

export default function NoticesPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', type: 'general', content: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['adminNotices'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/notices');
      return response.data.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (newNotice: any) => {
      return apiClient.post('/admin/notices', newNotice);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminNotices'] });
      setIsModalOpen(false);
      setFormData({ title: '', type: 'general', content: '' });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <header className="page-header">
          <h1 className="page-title">Notices</h1>
          <p className="page-subtitle">Broadcast updates to the entire society.</p>
        </header>
        <button 
          onClick={() => setIsModalOpen(true)}
          style={{ 
            backgroundColor: 'var(--primary-green)', 
            color: '#000', 
            padding: '12px 24px', 
            borderRadius: '8px',
            fontWeight: 600
          }}
        >
          + Create Notice
        </button>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {isLoading ? (
          <p style={{ padding: 24 }}>Loading notices...</p>
        ) : (
          <table className="table-container">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.title}</td>
                  <td>
                    <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)', textTransform: 'capitalize' }}>
                      {item.type}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.date}</td>
                  <td>
                    <button style={{ color: 'var(--primary-green)', fontWeight: 600 }}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '400px', backgroundColor: '#1A1A1A' }}>
            <h2 style={{ marginBottom: 20 }}>Create Notice</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Title</label>
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Category</label>
                <select 
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                >
                  <option value="general">General</option>
                  <option value="urgent">Urgent</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="event">Event</option>
                </select>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <label style={{ color: 'var(--text-muted)' }}>Content (Draft notes or full notice)</label>
                  <button 
                    type="button" 
                    onClick={async () => {
                      if (!formData.content) return alert('Enter some rough notes first!');
                      try {
                        const res = await apiClient.post('/ai/committee/draft-notice', { prompt: formData.content });
                        if (res.data?.success) {
                          setFormData({ ...formData, content: res.data.data });
                        }
                      } catch (err) {
                        alert('Failed to generate notice');
                      }
                    }}
                    style={{ color: '#4ADE80', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    ✨ Draft with AI
                  </button>
                </div>
                <textarea 
                  value={formData.content}
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  required
                  rows={8}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 20px', color: 'white' }}>Cancel</button>
                <button type="submit" disabled={createMutation.isPending} style={{ padding: '10px 20px', backgroundColor: 'var(--primary-green)', color: 'black', borderRadius: '8px', fontWeight: 600 }}>
                  {createMutation.isPending ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
