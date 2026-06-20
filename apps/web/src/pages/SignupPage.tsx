import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../lib/api-client';

export default function SignupPage({ onLogin }: { onLogin: (hasPhone: boolean) => void }) {
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (method === 'email') {
        const response = await apiClient.post('/auth/signup-email', { email, password });
        const payload = response.data?.data || response.data;
        localStorage.setItem('auth_token', payload.token);
        if (payload.refreshToken) localStorage.setItem('refresh_token', payload.refreshToken);
        onLogin(false);
      } else {
        if (!otpSent) {
          await apiClient.post('/auth/request-otp', { phoneNumber });
          setOtpSent(true);
        } else {
          const response = await apiClient.post('/auth/verify-otp', { phoneNumber, otp });
          const payload = response.data?.data || response.data;
          localStorage.setItem('auth_token', payload.token);
          if (payload.refreshToken) localStorage.setItem('refresh_token', payload.refreshToken);
          onLogin(true);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: 'var(--bg-dark)' }}>
      <div className="glass-panel" style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px' }}>Create Account</h1>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            style={{ flex: 1, padding: '8px', borderRadius: '4px', backgroundColor: method === 'email' ? 'var(--primary-green)' : 'rgba(255,255,255,0.1)', color: method === 'email' ? '#000' : '#fff' }}
            onClick={() => setMethod('email')}
          >Email</button>
          <button 
            style={{ flex: 1, padding: '8px', borderRadius: '4px', backgroundColor: method === 'phone' ? 'var(--primary-green)' : 'rgba(255,255,255,0.1)', color: method === 'phone' ? '#000' : '#fff' }}
            onClick={() => setMethod('phone')}
          >Phone</button>
        </div>

        {error && <div className="badge error">{error}</div>}

        <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)' }}>Phone Number (+91...)</label>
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

          <button type="submit" disabled={loading} style={{ backgroundColor: 'var(--primary-green)', color: '#000', padding: '14px', borderRadius: '8px', fontWeight: 600 }}>
            {loading ? 'Processing...' : method === 'email' ? 'Sign Up' : (otpSent ? 'Verify OTP' : 'Send OTP')}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-green)' }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
