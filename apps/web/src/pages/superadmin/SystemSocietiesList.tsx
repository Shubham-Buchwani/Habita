import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';
import { Link } from 'react-router-dom';
import { Building2, Plus, Users, Wrench } from 'lucide-react';

export default function SystemSocietiesList() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', city: '', totalFlats: '', subscriptionPlan: 'free' });

  const { data, isLoading } = useQuery({
    queryKey: ['systemSocieties'],
    queryFn: async () => {
      const response = await apiClient.get('/system-admin/societies');
      return response.data.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (newSociety: any) => {
      return apiClient.post('/system-admin/societies', newSociety);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSocieties'] });
      setIsModalOpen(false);
      setFormData({ name: '', city: '', totalFlats: '', subscriptionPlan: 'free' });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      totalFlats: parseInt(formData.totalFlats) || 0
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <header className="page-header">
          <h1 className="page-title">Platform Societies</h1>
          <p className="page-subtitle">Manage all onboarded societies on Habita.</p>
        </header>
        <button 
          onClick={() => setIsModalOpen(true)}
          style={{ 
            backgroundColor: 'var(--primary-green)', 
            color: '#000', 
            padding: '12px 24px', 
            borderRadius: '8px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Plus size={18} /> Add Society
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '24px' }}>
        {isLoading ? (
          <p>Loading societies...</p>
        ) : (
          data?.map((society: any) => (
            <Link to={`/system-admin/societies/${society.id}`} key={society.id} style={{ textDecoration: 'none' }}>
              <div className="glass-panel stat-card" style={{ cursor: 'pointer', transition: 'all 0.2s', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: 'rgba(74,222,128,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={20} color="#4ADE80" />
                  </div>
                  <div>
                    <h3 style={{ color: 'white', fontSize: '16px', margin: 0 }}>{society.name}</h3>
                    <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{society.city}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <Users size={14} /> {society.stats.residents} res
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <Building2 size={14} /> {society.stats.flats} flats
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}>
                    <Wrench size={14} /> {society.stats.complaints} issues
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '400px', backgroundColor: '#1A1A1A' }}>
            <h2 style={{ marginBottom: 20 }}>Onboard Society</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Society Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>City</label>
                <input 
                  type="text" 
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Total Flats/Units</label>
                <input 
                  type="number" 
                  value={formData.totalFlats}
                  onChange={e => setFormData({...formData, totalFlats: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Plan</label>
                <select 
                  value={formData.subscriptionPlan}
                  onChange={e => setFormData({...formData, subscriptionPlan: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                >
                  <option value="free">Free</option>
                  <option value="starter">Starter</option>
                  <option value="pro">Pro</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 20px', color: 'white' }}>Cancel</button>
                <button type="submit" disabled={createMutation.isPending} style={{ padding: '10px 20px', backgroundColor: 'var(--primary-green)', color: 'black', borderRadius: '8px', fontWeight: 600 }}>
                  {createMutation.isPending ? 'Saving...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
