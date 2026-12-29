import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API, { getImageUrl } from '../api';
import logo from '../assets/logo.jpeg';

export default function PartnerDashboard() {
  const navigate = useNavigate();
  const [partner, setPartner] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'products' | 'settings'
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Products State
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'AC Spare Parts',
    price: '',
    description: '',
    imageUrl: ''
  });

  // Settings State
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    fullName: '',
    phone: '',
    city: '',
    serviceCategory: ''
  });

  const showToast = (msg) => {
    setErrorMsg('');
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const showError = (msg) => {
    setToast('');
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const getAuthConfig = useCallback(() => {
    const token = localStorage.getItem('partnerToken');
    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('partnerToken');
    localStorage.removeItem('partnerData');
    navigate('/partner/login');
  }, [navigate]);

  // Fetch Partner Products from MongoDB
  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await API.get('/api/partner/products', getAuthConfig());
      if (res.data?.success) {
        setProducts(res.data.data || []);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      console.error('Fetch products error:', err);
    } finally {
      setProductsLoading(false);
    }
  }, [getAuthConfig, handleLogout]);

  useEffect(() => {
    const token = localStorage.getItem('partnerToken');
    const saved = localStorage.getItem('partnerData');
    if (!token || !saved) {
      navigate('/partner/login');
      return;
    }

    const parsedPartner = JSON.parse(saved);
    setPartner(parsedPartner);
    setSettingsForm({
      fullName: parsedPartner.fullName || '',
      phone: parsedPartner.phone || '',
      city: parsedPartner.city || '',
      serviceCategory: parsedPartner.serviceCategory || 'AC Services'
    });

    fetchProducts();
  }, [navigate, fetchProducts]);

  // Handle Product Photo Selection (Base64 Preview + Upload)
  const handleProductImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/image\/(jpeg|jpg|png|webp)/.test(file.type)) {
      showError('Only JPG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showError('Image size must be under 3MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProductForm((prev) => ({ ...prev, imageUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Add Product Handler (POST /api/partner/products)
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.price) return;

    setSavingProduct(true);
    try {
      const res = await API.post(
        '/api/partner/products',
        {
          name: productForm.name.trim(),
          category: productForm.category,
          price: Number(productForm.price),
          description: productForm.description.trim(),
          imageUrl: productForm.imageUrl || ''
        },
        getAuthConfig()
      );

      if (res.data?.success) {
        setProducts((prev) => [res.data.data, ...prev]);
        setProductForm({
          name: '',
          category: 'AC Spare Parts',
          price: '',
          description: '',
          imageUrl: ''
        });
        showToast(res.data.message || 'Product added successfully!');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      showError(err.response?.data?.message || 'Failed to add product. Please try again.');
    } finally {
      setSavingProduct(false);
    }
  };

  // Delete Product Handler (DELETE /api/partner/products/:id)
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this product?')) return;

    try {
      const res = await API.delete(`/api/partner/products/${id}`, getAuthConfig());
      if (res.data?.success) {
        setProducts((prev) => prev.filter((p) => p._id !== id));
        showToast(res.data.message || 'Product deleted successfully!');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      showError(err.response?.data?.message || 'Failed to delete product. Please try again.');
    }
  };

  // Settings Save Handler (PUT /api/partner/settings)
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);

    try {
      const res = await API.put(
        '/api/partner/settings',
        {
          fullName: settingsForm.fullName.trim(),
          phone: settingsForm.phone.trim(),
          city: settingsForm.city.trim(),
          serviceCategory: settingsForm.serviceCategory.trim()
        },
        getAuthConfig()
      );

      if (res.data?.success && res.data.partner) {
        setPartner(res.data.partner);
        localStorage.setItem('partnerData', JSON.stringify(res.data.partner));
        showToast(res.data.message || 'Settings saved successfully!');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      showError(err.response?.data?.message || 'Failed to update settings. Please try again.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!partner) return null;

  const partnerDirectoryState = {
    openBusinessForm: true,
    partnerPrefill: {
      businessName: partner.fullName || partner.userId || '',
      ownerName: partner.fullName || '',
      phone: partner.phone || '',
      city: partner.city || '',
      serviceCategory: partner.serviceCategory || ''
    }
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.brand}>
          <img src={logo} alt="Chintu Cool AC" style={styles.logo} />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#ff8a00' }}>Partner Dashboard</h2>
            <small style={{ color: '#cbd5e1' }}>Welcome, {partner.userId}</small>
          </div>
        </div>

        <div style={styles.headerActions}>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            style={{
              ...styles.navActionBtn,
              background: activeTab === 'products' ? '#ff8a00' : '#1e293b'
            }}
          >
            📦 Add Product
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            style={{
              ...styles.navActionBtn,
              background: activeTab === 'settings' ? '#0284c7' : '#1e293b'
            }}
          >
            ⚙️ Settings
          </button>
          <Link to="/partners" style={styles.directoryBtn}>View Directory</Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main style={styles.main}>
        {/* Quick Tab Switcher */}
        <div style={styles.tabBar}>
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            style={{
              ...styles.tabBtn,
              background: activeTab === 'overview' ? '#0284c7' : '#fff',
              color: activeTab === 'overview' ? '#fff' : '#334155',
              borderColor: activeTab === 'overview' ? '#0284c7' : '#cbd5e1'
            }}
          >
            🏠 Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            style={{
              ...styles.tabBtn,
              background: activeTab === 'products' ? '#0284c7' : '#fff',
              color: activeTab === 'products' ? '#fff' : '#334155',
              borderColor: activeTab === 'products' ? '#0284c7' : '#cbd5e1'
            }}
          >
            📦 Add Product ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            style={{
              ...styles.tabBtn,
              background: activeTab === 'settings' ? '#0284c7' : '#fff',
              color: activeTab === 'settings' ? '#fff' : '#334155',
              borderColor: activeTab === 'settings' ? '#0284c7' : '#cbd5e1'
            }}
          >
            ⚙️ Settings
          </button>
        </div>

        {toast && <div style={styles.toast}>✅ {toast}</div>}
        {errorMsg && <div style={styles.errorToast}>❌ {errorMsg}</div>}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div style={styles.card}>
            <h1 style={{ margin: '0 0 6px', fontSize: '1.5rem', color: '#0f172a' }}>
              {partner.fullName || partner.userId}
            </h1>
            <p style={{ margin: '0 0 20px', color: '#64748b', fontWeight: 600 }}>
              Partner Account Status:{' '}
              <span style={{ color: '#15803d', fontWeight: 800 }}>{partner.status}</span>
            </p>

            <div style={styles.grid}>
              <div style={styles.item}>
                <strong style={styles.itemLabel}>Unique User ID</strong>
                <span style={styles.itemVal}>{partner.userId}</span>
              </div>
              <div style={styles.item}>
                <strong style={styles.itemLabel}>Service Category</strong>
                <span style={{ ...styles.itemVal, color: '#0284c7' }}>{partner.serviceCategory}</span>
              </div>
              <div style={styles.item}>
                <strong style={styles.itemLabel}>Phone</strong>
                <span style={styles.itemVal}>{partner.phone || 'Not added'}</span>
              </div>
              <div style={styles.item}>
                <strong style={styles.itemLabel}>City</strong>
                <span style={styles.itemVal}>{partner.city || 'Not added'}</span>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link
                to="/partners#partner-form"
                state={partnerDirectoryState}
                style={styles.primaryBtn}
              >
                + List Your Business in Directory
              </Link>
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                style={styles.orangeBtn}
              >
                📦 Add a New Product
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: ADD PRODUCT */}
        {activeTab === 'products' && (
          <div style={styles.card}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: '#0f172a' }}>
              📦 Add Product / Service Item
            </h2>
            <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.9rem' }}>
              Add your spare parts, AC units, motors, or service packages here. All items are saved to the database.
            </p>

            <form onSubmit={handleAddProduct} style={styles.form}>
              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Product / Item Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Split AC Copper Pipe / Capacitor"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Category *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    style={styles.selectBlue}
                  >
                    <option value="AC Spare Parts">AC Spare Parts</option>
                    <option value="Refrigerator Parts">Refrigerator Parts</option>
                    <option value="Washing Machine Parts">Washing Machine Parts</option>
                    <option value="Motors & Winding">Motors & Winding</option>
                    <option value="Fans & Wiring">Fans & Wiring</option>
                    <option value="Service Package">Service Package</option>
                  </select>
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Price (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 499"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  style={styles.input}
                />
              </div>

              {/* PRODUCT PHOTO UPLOAD WITH FIXED PREVIEW BOX */}
              <div style={styles.field}>
                <label style={styles.label}>Product Photo (Optional, JPG/PNG/WEBP under 3MB)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleProductImageChange}
                  style={styles.fileInput}
                />
                {productForm.imageUrl && (
                  <div style={styles.previewWrap}>
                    <img
                      src={productForm.imageUrl}
                      alt="Product preview"
                      style={styles.previewImg}
                    />
                    <button
                      type="button"
                      onClick={() => setProductForm((prev) => ({ ...prev, imageUrl: '' }))}
                      style={styles.removeImgBtn}
                    >
                      ✕ Remove Photo
                    </button>
                  </div>
                )}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea
                  rows="3"
                  placeholder="Enter product details, warranty, or specifications..."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  style={styles.input}
                />
              </div>

              <button type="submit" disabled={savingProduct} style={styles.orangeBtn}>
                {savingProduct ? 'Saving...' : '+ Add Product'}
              </button>
            </form>

            {/* Product List */}
            <div style={{ marginTop: '28px' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', color: '#0f172a' }}>
                Your Added Products ({products.length})
              </h3>
              {productsLoading ? (
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading products...</p>
              ) : products.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                  No products have been added yet.
                </p>
              ) : (
                <div style={styles.productGrid}>
                  {products.map((item) => (
                    <div key={item._id} style={styles.productCard}>
                      {/* Fixed-size Image Container (prevents overlap with text) */}
                      <div style={styles.productImgWrap}>
                        {item.imageUrl ? (
                          <img
                            src={
                              item.imageUrl.startsWith('data:')
                                ? item.imageUrl
                                : getImageUrl(item.imageUrl)
                            }
                            alt={item.name}
                            style={styles.productImg}
                          />
                        ) : (
                          <div style={styles.productImgPlaceholder}>📦 No Photo</div>
                        )}
                      </div>

                      <div style={styles.productBody}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={styles.productBadge}>{item.category}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(item._id)}
                            style={styles.deleteBtn}
                          >
                            🗑 Delete
                          </button>
                        </div>
                        <h4 style={styles.productTitle}>{item.name}</h4>
                        <p style={styles.productPrice}>₹{item.price}</p>
                        {item.description && (
                          <p style={styles.productDesc}>{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS */}
        {activeTab === 'settings' && (
          <div style={styles.card}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: '#0f172a' }}>
              ⚙️ Account Settings
            </h2>
            <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.9rem' }}>
              Update your profile details and contact information.
            </p>

            <form onSubmit={handleSaveSettings} style={styles.form}>
              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    type="text"
                    value={settingsForm.fullName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, fullName: e.target.value })}
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Phone Number</label>
                  <input
                    type="tel"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label style={styles.label}>City</label>
                  <input
                    type="text"
                    value={settingsForm.city}
                    onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Service Categories</label>
                  <input
                    type="text"
                    value={settingsForm.serviceCategory}
                    onChange={(e) => setSettingsForm({ ...settingsForm, serviceCategory: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>

              <button type="submit" disabled={savingSettings} style={styles.primaryBtn}>
                {savingSettings ? 'Saving...' : '💾 Save Settings'}
              </button>
            </form>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.footerGrid}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <img src={logo} alt="Chintu Cool AC Service" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
              <strong style={{ color: '#ff8a00', fontSize: '1.05rem' }}>Chintu Cool AC Service</strong>
            </div>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.86rem', lineHeight: 1.5 }}>
              Doorstep AC, Refrigerator, Washing Machine, Motor, Fan &amp; Complete Electrical Repair Solutions.
            </p>
          </div>

          <div style={styles.footerCol}>
            <h4 style={styles.footerHeading}>Quick Links</h4>
            <Link to="/" style={styles.footerLink}>Home</Link>
            <Link to="/services" style={styles.footerLink}>Services</Link>
            <Link to="/partners" style={styles.footerLink}>Partners Directory</Link>
            <Link to="/blog" style={styles.footerLink}>Blog</Link>
          </div>

          <div style={styles.footerCol}>
            <h4 style={styles.footerHeading}>Support Contact</h4>
            <a href="tel:+919354397318" style={styles.footerLink}>📞 +91 93543 97318</a>
            <a href="mailto:gaurav25543@gmail.com" style={styles.footerLink}>✉️ gaurav25543@gmail.com</a>
            <a
              href="https://wa.me/919354397318"
              target="_blank"
              rel="noreferrer"
              style={styles.footerLink}
            >
              💬 WhatsApp Support
            </a>
          </div>
        </div>

        <div style={styles.footerBottom}>
          © 2026 Chintu Cool AC Service. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#f8fafc',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  header: {
    background: '#0f172a',
    color: '#fff',
    padding: '16px 28px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px'
  },
  brand: { display: 'flex', alignItems: 'center', gap: '12px' },
  logo: { width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #ff8a00' },
  headerActions: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' },
  navActionBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.2)',
    fontWeight: 700,
    fontSize: '0.84rem',
    cursor: 'pointer'
  },
  directoryBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    background: '#0284c7',
    color: '#fff',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: '0.84rem'
  },
  logoutBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.84rem'
  },
  main: {
    flex: 1,
    width: '100%',
    maxWidth: '960px',
    margin: '32px auto',
    padding: '0 20px',
    boxSizing: 'border-box'
  },
  tabBar: { display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' },
  tabBtn: {
    padding: '9px 16px',
    borderRadius: '9px',
    border: '1.5px solid #cbd5e1',
    fontWeight: 800,
    fontSize: '0.86rem',
    cursor: 'pointer'
  },
  toast: {
    background: '#dcfce7',
    color: '#15803d',
    border: '1.5px solid #86efac',
    padding: '10px 14px',
    borderRadius: '9px',
    fontWeight: 800,
    fontSize: '0.88rem',
    marginBottom: '16px',
    textAlign: 'left'
  },
  errorToast: {
    background: '#fee2e2',
    color: '#b91c1c',
    border: '1.5px solid #fca5a5',
    padding: '10px 14px',
    borderRadius: '9px',
    fontWeight: 800,
    fontSize: '0.88rem',
    marginBottom: '16px',
    textAlign: 'left'
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '28px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 6px 24px rgba(15,23,42,0.06)',
    textAlign: 'left'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '14px',
    background: '#f8fafc',
    padding: '18px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0'
  },
  item: { display: 'flex', flexDirection: 'column', gap: '4px' },
  itemLabel: { fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase' },
  itemVal: { fontSize: '1rem', fontWeight: 800, color: '#0f172a' },
  primaryBtn: {
    display: 'inline-block',
    padding: '11px 20px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #0284c7, #0369a1)',
    color: '#fff',
    textDecoration: 'none',
    border: 'none',
    fontWeight: 800,
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  orangeBtn: {
    display: 'inline-block',
    padding: '11px 20px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #ff8a00, #ea580c)',
    color: '#fff',
    border: 'none',
    fontWeight: 800,
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  formRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px', textAlign: 'left' },
  label: { fontSize: '0.82rem', fontWeight: 800, color: '#334155' },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '9px',
    border: '1.5px solid #cbd5e1',
    fontSize: '0.92rem',
    outline: 'none',
    boxSizing: 'border-box'
  },
  fileInput: {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '9px',
    border: '1.5px dashed #0284c7',
    backgroundColor: '#f0f9ff',
    fontSize: '0.86rem',
    cursor: 'pointer',
    boxSizing: 'border-box'
  },
  previewWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '8px'
  },
  previewImg: {
    width: '120px',
    height: '120px',
    objectFit: 'cover',
    borderRadius: '10px',
    border: '1.5px solid #cbd5e1',
    flexShrink: 0,
    display: 'block'
  },
  removeImgBtn: {
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '7px',
    fontSize: '0.8rem',
    fontWeight: 800,
    cursor: 'pointer'
  },
  selectBlue: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '9px',
    backgroundColor: '#eff6ff',
    color: '#0369a1',
    border: '2px solid #0284c7',
    fontWeight: 800,
    fontSize: '0.92rem',
    outline: 'none',
    cursor: 'pointer'
  },
  productGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px'
  },
  productCard: {
    background: '#f8fafc',
    border: '1.5px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left'
  },
  productImgWrap: {
    width: '100%',
    height: '160px',
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
    flexShrink: 0
  },
  productImg: {
    width: '100%',
    height: '160px',
    objectFit: 'cover',
    display: 'block'
  },
  productImgPlaceholder: {
    width: '100%',
    height: '160px',
    display: 'grid',
    placeItems: 'center',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    fontSize: '0.9rem',
    fontWeight: 800
  },
  productBody: {
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  productBadge: {
    background: '#e0f2fe',
    color: '#0369a1',
    fontSize: '0.72rem',
    fontWeight: 800,
    padding: '3px 8px',
    borderRadius: '6px'
  },
  productTitle: {
    margin: '4px 0 0',
    color: '#0f172a',
    fontSize: '1rem',
    wordBreak: 'break-word'
  },
  productPrice: {
    margin: 0,
    color: '#0284c7',
    fontWeight: 900,
    fontSize: '1.05rem'
  },
  productDesc: {
    margin: 0,
    color: '#475569',
    fontSize: '0.84rem',
    lineHeight: 1.45,
    wordBreak: 'break-word'
  },
  deleteBtn: {
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '0.74rem',
    fontWeight: 800,
    cursor: 'pointer'
  },
  footer: {
    background: '#0f172a',
    color: '#e2e8f0',
    padding: '32px 28px 18px',
    marginTop: 'auto'
  },
  footerGrid: {
    maxWidth: '960px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '24px',
    textAlign: 'left'
  },
  footerCol: { display: 'flex', flexDirection: 'column', gap: '8px' },
  footerHeading: { margin: '0 0 6px', color: '#fff', fontSize: '0.95rem', fontWeight: 800 },
  footerLink: { color: '#94a3b8', textDecoration: 'none', fontSize: '0.86rem', fontWeight: 600 },
  footerBottom: {
    maxWidth: '960px',
    margin: '24px auto 0',
    paddingTop: '14px',
    borderTop: '1px solid rgba(255,255,255,0.12)',
    textAlign: 'center',
    fontSize: '0.8rem',
    color: '#64748b'
  }
};