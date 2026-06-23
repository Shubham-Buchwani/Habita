import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, Pencil, Trash2, X } from 'lucide-react';
import { apiClient } from '../lib/api-client';

export default function StaffPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    role: 'security_guard',
    phoneNumber: '',
    shift: 'morning',
    salary: ''
  });

  const { data, isLoading } = useQuery({
    queryKey: ['adminStaff'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/staff');
      return response.data.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (newStaff: any) => {
      const res = await apiClient.post('/staff', newStaff);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStaff'] });
      closeModal();
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiClient.patch(`/staff/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStaff'] });
      closeModal();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.delete(`/staff/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStaff'] });
    }
  });

  const openModal = (staff?: any) => {
    if (staff) {
      setEditingStaff(staff);
      setFormData({
        name: staff.name,
        role: staff.rawRole || staff.role.replace(' ', '_'),
        phoneNumber: staff.phoneNumber || '',
        shift: staff.shift,
        salary: staff.salary ? String(staff.salary) : ''
      });
    } else {
      setEditingStaff(null);
      setFormData({
        name: '',
        role: 'security_guard',
        phoneNumber: '',
        shift: 'morning',
        salary: ''
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStaff(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      salary: formData.salary ? parseFloat(formData.salary) : undefined
    };

    if (editingStaff) {
      updateMutation.mutate({ id: editingStaff.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div>
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">Staff Management</h1>
          <p className="page-subtitle">Track society staff attendance and roles.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Add Staff
        </button>
      </header>

      {isLoading ? (
        <p>Loading staff data...</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <div className="glass-panel" style={{ flex: '1 1 250px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ padding: '16px', backgroundColor: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px' }}>
                <Users size={24} color="#8B5CF6" />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>Staff Present</h3>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{data?.presentCount || 0} / {data?.totalStaff || 0}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table-container">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Shift Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.staff?.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                      No staff members registered.
                    </td>
                  </tr>
                ) : (
                  data?.staff?.map((s: any) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td style={{ textTransform: 'capitalize' }}>{s.role}</td>
                      <td>{s.shift}</td>
                      <td>
                        <span className={`badge ${s.status === 'Present' ? 'success' : 'error'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <button 
                            className="btn-icon" 
                            style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                            onClick={() => openModal(s)}
                            title="Edit Staff"
                          >
                            <Pencil size={18} />
                          </button>
                          <button 
                            className="btn-icon" 
                            style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }}
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this staff member?')) {
                                deleteMutation.mutate(s.id);
                              }
                            }}
                            title="Delete Staff"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-panel" style={{ width: '400px', maxWidth: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600 }}>{editingStaff ? 'Edit Staff' : 'Add New Staff'}</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="form-input"
                  placeholder="e.g. Ramesh Kumar"
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="form-input"
                  required
                >
                  <option value="security_guard">Security Guard</option>
                  <option value="housekeeping">Housekeeping</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="maid">Maid</option>
                  <option value="cook">Cook</option>
                  <option value="driver">Driver</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone Number (Optional)</label>
                <input 
                  type="tel" 
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="form-input"
                  placeholder="+91..."
                />
              </div>
              <div className="form-group">
                <label>Shift</label>
                <select 
                  value={formData.shift}
                  onChange={(e) => setFormData({...formData, shift: e.target.value})}
                  className="form-input"
                  required
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="night">Night</option>
                  <option value="any">Any</option>
                </select>
              </div>
              <div className="form-group">
                <label>Monthly Salary (Optional)</label>
                <input 
                  type="number" 
                  value={formData.salary}
                  onChange={(e) => setFormData({...formData, salary: e.target.value})}
                  className="form-input"
                  placeholder="e.g. 15000"
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ marginTop: '8px' }}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingStaff ? 'Save Changes' : 'Add Staff'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
