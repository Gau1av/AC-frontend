import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import logo from '../assets/logo.jpeg';

const SERVICE_OPTIONS = [
  'AC Services',
  'Refrigerator Repair',
  'Washing Machine Repair',
  'Motor Repair & Rewinding',
  'Fan Repair & Installation',
  'House Wiring',
  'All Electric Works',
  'Microwave Repair',
  'Multi-appliance Service'
];

export default function PartnerSignup() {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const [form, setForm] = useState({
    userId: '',
    password: '',
    fullName: '',
    phone: '',
    city: '',
    selectedCategories: ['AC Services']
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Bahar click karne par dropdown band ho jaye
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCategoryToggle = (category) => {
    setForm((prev) => {
      const exists = prev.selectedCategories.includes(category);
      if (exists) {
        return {
          ...prev,
          selectedCategories: prev.selectedCategories.filter((c) => c !== category)
        };
      }
      return {
        ...prev,
        selectedCategories: [...prev.selectedCategories, category]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.selectedCategories.length === 0) {
      setError('Kam se kam 1 service category select karein.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        userId: form.userId,
        password: form.password,
        fullName: form.fullName,
        phone: form.phone,
        city: form.city,
        serviceCategory: form.selectedCategories.join(', ')
      };

      const res = await API.post('/api/partner/signup', payload);
      if (res.data.success) {
        setSuccess('Account ban gaya! Sign In page par redirect ho rahe hain...');
        setTimeout(() => {
          navigate('/partner/login', { state: { userId: form.userId } });
        }, 1200);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Dubara try karein.');
    } finally {
      setLoading(false);
    }
  };

  const getDisplayText = () => {
    if (form.selectedCategories.length === 0) return 'Select Categories...';
    if (form.selectedCategories.length === 1) return form.selectedCategories[0];
    return `${form.selectedCategories.length} categories selected (${form.selectedCategories[0]}...)`;
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <img src={logo} alt="Chintu Cool AC" style={styles.logo} />
          <h2 style={styles.title}>Partner Sign Up</h2>
        </div>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Unique User ID *</label>
            <input
              type="text"
              required
              placeholder="e.g. rahul_ac_01"
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Set Password *</label>
            <input
              type="password"
              required
              minLength={4}
              placeholder="Min 4 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input
              type="text"
              placeholder="Full name or Business Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Phone Number</label>
              <input
                type="tel"
                placeholder="10-digit mobile"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>City</label>
              <input
                type="text"
                placeholder="e.g. Noida"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                style={styles.input}
              />
            </div>
          </div>

          {/* 🔵 CLICK-TO-OPEN MULTI-SELECT DROPDOWN */}
          <div style={{ ...styles.field, position: 'relative' }} ref={dropdownRef}>
            <label style={{ ...styles.label, color: '#0284c7' }}>
              Select Category
            </label>

            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              style={styles.dropdownTrigger}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {getDisplayText()}
              </span>
              <span style={{ fontSize: '0.75rem', marginLeft: '8px' }}>
                {isDropdownOpen ? '▲' : '▼'}
              </span>
            </button>

            {isDropdownOpen && (
              <div style={styles.dropdownMenu}>
                {SERVICE_OPTIONS.map((srv) => {
                  const isChecked = form.selectedCategories.includes(srv);
                  return (
                    <label
                      key={srv}
                      style={{
                        ...styles.dropdownOption,
                        backgroundColor: isChecked ? '#eff6ff' : '#ffffff',
                        color: isChecked ? '#0369a1' : '#1e293b'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleCategoryToggle(srv)}
                        style={styles.checkboxInput}
                      />
                      <span style={{ fontSize: '0.86rem', fontWeight: isChecked ? 800 : 600 }}>
                        {srv}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p style={styles.footerText}>
          already have an account?{' '}
          <Link to="/partner/login" style={styles.link}>Sign In</Link>
        </p>
        <Link to="/" style={styles.backLink}>← Back to Home</Link>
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
    maxWidth: '460px',
    background: '#ffffff',
    borderRadius: '18px',
    padding: '32px 28px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.3)'
  },
  brand: { textAlign: 'center', marginBottom: '22px' },
  logo: { width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0284c7' },
  title: { margin: '10px 0 4px', color: '#0f172a', fontSize: '1.5rem', fontWeight: 900 },
  subtitle: { margin: 0, color: '#64748b', fontSize: '0.88rem', fontWeight: 600 },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px', textAlign: 'left' },
  label: { fontSize: '0.82rem', fontWeight: 800, color: '#334155' },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '9px',
    border: '1.5px solid #cbd5e1',
    fontSize: '0.92rem',
    outline: 'none'
  },
  dropdownTrigger: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '9px',
    backgroundColor: '#eff6ff',
    color: '#0369a1',
    border: '2px solid #0284c7',
    fontWeight: 800,
    fontSize: '0.92rem',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left'
  },
  dropdownMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: '6px',
    backgroundColor: '#ffffff',
    border: '1.5px solid #0284c7',
    borderRadius: '10px',
    boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)',
    maxHeight: '220px',
    overflowY: 'auto',
    zIndex: 50,
    padding: '6px'
  },
  dropdownOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '9px 10px',
    borderRadius: '7px',
    cursor: 'pointer',
    transition: 'background 0.15s ease'
  },
  checkboxInput: {
    width: '16px',
    height: '16px',
    accentColor: '#0284c7',
    cursor: 'pointer',
    flexShrink: 0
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
    marginBottom: '14px'
  },
  success: {
    background: '#dcfce7',
    color: '#15803d',
    padding: '10px 12px',
    borderRadius: '8px',
    fontSize: '0.84rem',
    fontWeight: 700,
    marginBottom: '14px'
  },
  footerText: { textAlign: 'center', fontSize: '0.86rem', color: '#475569', marginTop: '18px' },
  link: { color: '#0284c7', fontWeight: 800, textDecoration: 'none' },
  backLink: { display: 'block', textAlign: 'center', marginTop: '10px', color: '#64748b', fontSize: '0.82rem', textDecoration: 'none' }
};