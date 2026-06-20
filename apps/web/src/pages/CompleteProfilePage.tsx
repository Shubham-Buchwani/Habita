import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../lib/api-client';

export default function CompleteProfilePage({ onComplete }: { onComplete: () => void }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/auth/complete-profile', { phoneNumber, name });
      localStorage.setItem('auth_token', response.data.token);
      if (response.data.refreshToken) localStorage.setItem('refresh_token', response.data.refreshToken);
      onComplete();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: 'var(--bg-dark)' }}>
      <div className="glass-panel" style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px' }}>Complete Your Profile</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>A mobile number is required to receive important alerts on WhatsApp.</p>

        {error && <div className="badge error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Full Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Mobile Number</label>
            <input type="text" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="+91..." style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }} />
          </div>

          <button type="submit" disabled={loading} style={{ backgroundColor: 'var(--primary-green)', color: '#000', padding: '14px', borderRadius: '8px', fontWeight: 600 }}>
            {loading ? 'Saving...' : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
