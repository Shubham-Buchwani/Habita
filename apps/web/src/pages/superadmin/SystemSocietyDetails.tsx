import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../../lib/api-client';
import { Building2, ArrowLeft, Users, Shield, Plus } from 'lucide-react';

export default function SystemSocietyDetails() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({ phoneNumber: '', roleTitle: 'Secretary' });

  const { data: society, isLoading } = useQuery({
    queryKey: ['systemSociety', id],
    queryFn: async () => {
      const response = await apiClient.get(`/system-admin/societies/${id}`);
      return response.data.data;
    }
  });

  const addAdminMutation = useMutation({
    mutationFn: async (newAdmin: any) => {
      return apiClient.post(`/system-admin/societies/${id}/admins`, newAdmin);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSociety', id] });
      setIsAdminModalOpen(false);
      setAdminForm({ phoneNumber: '', roleTitle: 'Secretary' });
    }
  });

  if (isLoading) return <div style={{ padding: 40 }}>Loading society...</div>;
  if (!society) return <div style={{ padding: 40, color: 'red' }}>Society not found</div>;

  return (
    <div>
      <Link to="/system-admin" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary-green)', textDecoration: 'none', marginBottom: 24, fontWeight: 600 }}>
        <ArrowLeft size={16} /> Back to Directory
      </Link>

      <header className="page-header">
        <h1 className="page-title">{society.name}</h1>
        <p className="page-subtitle">{society.city} • {society.subscriptionPlan} plan</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '24px' }}>
        <div className="glass-panel stat-card">
          <span className="stat-label">Onboarded Units</span>
          <span className="stat-value">{society._count.flats} / {society.totalFlats}</span>
        </div>
        <div className="glass-panel stat-card">
          <span className="stat-label">Registered Users</span>
          <span className="stat-value">{society._count.users}</span>
        </div>
      </div>

      <div style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={20} color="var(--primary-green)" /> Committee Admins
          </h2>
          <button 
            onClick={() => setIsAdminModalOpen(true)}
            style={{ 
              backgroundColor: 'rgba(74,222,128,0.1)', 
              color: 'var(--primary-green)', 
              padding: '8px 16px', 
              borderRadius: '8px',
              fontWeight: 600,
              border: '1px solid var(--primary-green)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Plus size={16} /> Assign Admin
          </button>
        </div>

        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          {society.admins?.length === 0 ? (
            <p style={{ padding: 24, color: 'var(--text-muted)' }}>No admins assigned yet.</p>
          ) : (
            <table className="table-container">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {society.admins.map((admin: any) => (
                  <tr key={admin.id}>
                    <td style={{ fontWeight: 600 }}>{admin.name || 'Pending Onboarding'}</td>
                    <td>{admin.phoneNumber}</td>
                    <td>
                      <span className="badge" style={{ backgroundColor: 'var(--primary-green)', color: '#000' }}>
                        {admin.roleTitle}
                      </span>
                    </td>
                    <td>
                      <button style={{ color: '#EF4444', fontWeight: 600 }}>Revoke</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isAdminModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '400px', backgroundColor: '#1A1A1A' }}>
            <h2 style={{ marginBottom: 20 }}>Assign Society Admin</h2>
            <form onSubmit={e => { e.preventDefault(); addAdminMutation.mutate(adminForm); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Phone Number (with +91)</label>
                <input 
                  type="text" 
                  value={adminForm.phoneNumber}
                  onChange={e => setAdminForm({...adminForm, phoneNumber: e.target.value})}
                  required
                  placeholder="+919876543210"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-muted)' }}>Role Title</label>
                <select 
                  value={adminForm.roleTitle}
                  onChange={e => setAdminForm({...adminForm, roleTitle: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}
                >
                  <option value="President">President</option>
                  <option value="Secretary">Secretary</option>
                  <option value="Treasurer">Treasurer</option>
                  <option value="Admin">General Admin</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
                <button type="button" onClick={() => setIsAdminModalOpen(false)} style={{ padding: '10px 20px', color: 'white' }}>Cancel</button>
                <button type="submit" disabled={addAdminMutation.isPending} style={{ padding: '10px 20px', backgroundColor: 'var(--primary-green)', color: 'black', borderRadius: '8px', fontWeight: 600 }}>
                  {addAdminMutation.isPending ? 'Assigning...' : 'Assign Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
