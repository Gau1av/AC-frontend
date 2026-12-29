import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import API from '../api';
import logo from '../assets/logo.jpeg';

export default function PartnerLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    userId: location.state?.userId || '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-redirect if already signed in
  useEffect(() => {
    const token = localStorage.getItem('partnerToken');
    const saved = localStorage.getItem('partnerData');
    if (token && saved) {
      navigate('/partner/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post('/api/partner/login', {
        userId: form.userId.trim(),
        password: form.password
      });
      if (res.data.success) {
        localStorage.setItem('partnerToken', res.data.token);
        localStorage.setItem('partnerData', JSON.stringify(res.data.partner));
        navigate('/partner/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check User ID & Password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <img src={logo} alt="Chintu Cool AC" style={styles.logo} />
          <h2 style={styles.title}>Partner Sign In</h2>
          <p style={styles.subtitle}>Manage your profile, business listing &amp; products</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>User ID</label>
            <input
              type="text"
              required
              autoComplete="username"
              placeholder="Enter your unique User ID"
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <div style={styles.passwordWrap}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={{ ...styles.input, paddingRight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={styles.eyeBtn}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p style={styles.footerText}>
          New partner?{' '}
          <Link to="/partner/signup" style={styles.link}>Create an Account</Link>
        </p>

        <div style={styles.bottomLinks}>
          <Link to="/partners" style={styles.backLink}>View Partners Directory</Link>
          <span style={{ color: '#cbd5e1' }}>•</span>
          <Link to="/" style={styles.backLink}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    padding: '24px 16px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    background: '#ffffff',
    borderRadius: '18px',
    padding: '32px 28px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
    boxSizing: 'border-box'
  },
  brand: { textAlign: 'center', marginBottom: '22px' },
  logo: { width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0284c7' },
  title: { margin: '10px 0 4px', color: '#0f172a', fontSize: '1.5rem', fontWeight: 900 },
  subtitle: { margin: 0, color: '#64748b', fontSize: '0.86rem', fontWeight: 600 },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px', textAlign: 'left' },
  label: { fontSize: '0.82rem', fontWeight: 800, color: '#334155' },
  passwordWrap: { position: 'relative', width: '100%' },
  input: {
    width: '100%',
    padding: '11px 12px',
    borderRadius: '9px',
    border: '1.5px solid #cbd5e1',
    fontSize: '0.94rem',
    color: '#0f172a',
    backgroundColor: '#ffffff',
    outline: 'none',
    boxSizing: 'border-box'
  },
  eyeBtn: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: '2px 4px',
    lineHeight: 1
  },
  button: {
    marginTop: '6px',
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #0284c7, #0369a1)',
    color: '#fff',
    fontSize: '0.96rem',
    fontWeight: 800,
    cursor: 'pointer'
  },
  error: {
    background: '#fee2e2',
    color: '#b91c1c',
    padding: '10px 12px',
    borderRadius: '8px',
    fontSize: '0.84rem',
    fontWeight: 700,
    marginBottom: '14px',
    textAlign: 'left'
  },
  footerText: { textAlign: 'center', fontSize: '0.86rem', color: '#475569', marginTop: '18px' },
  link: { color: '#0284c7', fontWeight: 800, textDecoration: 'none' },
  bottomLinks: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px',
    marginTop: '12px',
    flexWrap: 'wrap'
  },
  backLink: { color: '#64748b', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }
};