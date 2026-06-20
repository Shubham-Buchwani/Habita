import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../lib/api-client';

export default function LoginPage({ onLogin }: { onLogin: (hasPhone: boolean) => void }) {
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+919876543210');
  const [otp, setOtp] = useState('123456');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (method === 'email') {
        const response = await apiClient.post('/auth/login-email', { email, password });
        const payload = response.data?.data || response.data;
        localStorage.setItem('auth_token', payload.token);
        if (payload.refreshToken) localStorage.setItem('refresh_token', payload.refreshToken);
        onLogin(!!payload.user?.phoneNumber);
      } else {
        if (!otpSent) {
          await apiClient.post('/auth/request-otp', { phoneNumber });
          setOtpSent(true);
        } else {
          const response = await apiClient.post('/auth/verify-otp', { phoneNumber, otp });
          const payload = response.data?.data || response.data;
          localStorage.setItem('auth_token', payload.token);
          if (payload.refreshToken) localStorage.setItem('refresh_token', payload.refreshToken);
          onLogin(!!payload.user?.phoneNumber);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: 'var(--bg-dark)' }}>
      <div className="glass-panel" style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '-0.5px' }}>Society OS Admin</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Login to the Management Dashboard</p>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            style={{ flex: 1, padding: '8px', borderRadius: '4px', backgroundColor: method === 'email' ? 'var(--primary-green)' : 'rgba(255,255,255,0.1)', color: method === 'email' ? '#000' : '#fff' }}
            onClick={() => setMethod('email')}
          >Email</button>
          <button 
            style={{ flex: 1, padding: '8px', borderRadius: '4px', backgroundColor: method === 'phone' ? 'var(--primary-green)' : 'rgba(255,255,255,0.1)', color: method === 'phone' ? '#000' : '#fff' }}
            onClick={() => setMethod('phone')}
          >Phone OTP</button>
        </div>

        {error && <div className="badge error">{error}</div>}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {method === 'email' ? (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }} />
              </div>
            </>
          ) : (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Phone Number</label>
                <input type="text" disabled={otpSent} required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }} />
              </div>
              {otpSent && (
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>OTP</label>
                  <input type="text" required value={otp} onChange={(e) => setOtp(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)', color: 'white' }} />
                </div>
              )}
            </>
          )}

          <button type="submit" disabled={loading} style={{ backgroundColor: 'var(--primary-green)', color: '#000', padding: '14px', borderRadius: '8px', fontWeight: 600, marginTop: '8px' }}>
            {loading ? 'Processing...' : method === 'email' ? 'Login' : (otpSent ? 'Verify OTP' : 'Send OTP')}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          Don't have an account? <Link to="/signup" style={{ color: 'var(--primary-green)' }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}
