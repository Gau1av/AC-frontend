import { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import API, { getImageUrl } from '../api';
import logo from '../assets/logo.jpeg';
import ac from '../assets/ac.jpg';
import fan from '../assets/fan.webp';
import washingMachine from '../assets/washing machine.avif';
import refrigerator from '../assets/refrigerator.jpg';
import motor from '../assets/motor.jpg';
import microwave from '../assets/micro wave.avif';
import houseWiring from '../assets/house wiring.webp';
import otherAppliance from '../assets/logo.jpeg';
import preventiveMaintenance from '../assets/preventive maintenance.webp';
import multiApplianceService from '../assets/logo.jpeg';
import allElectricWork from '../assets/logo.jpeg';
import './Partners.css';

const INITIAL_FORM = {
  businessName: '',
  ownerName: '',
  phone: '',
  email: '',
  state: '',
  city: '',
  address: '',
  serviceCategories: [], // Multi-select array
  description: '',
  serviceAreas: '',
  experienceYears: '',
  serviceHours: '',
  priceRange: ''
};

// All available service categories
const ALL_SERVICE_OPTIONS = [
  'AC Repair & Service',
  'Refrigerator Repair',
  'Washing Machine Repair',
  'Motor Repair & Rewinding',
  'Fan Repair & Installation',
  'House Wiring',
  'All Electric Works',
  'Microwave Repair',
  'Preventive Maintenance',
  'Multi-appliance Service',
  'Other Home Appliances'
];

// Category alias mapping (helps auto-match labels from PartnerDashboard)
const CATEGORY_ALIAS_MAP = {
  'AC Services': 'AC Repair & Service',
  'AC Repair': 'AC Repair & Service',
  'Refrigerator': 'Refrigerator Repair',
  'Washing Machine': 'Washing Machine Repair',
  'Motor Repair': 'Motor Repair & Rewinding',
  'Fan Repair': 'Fan Repair & Installation',
  'Electric Works': 'All Electric Works'
};

// Automatic default photo mapping per service category
const CATEGORY_DEFAULT_IMAGES = {
  'AC Repair & Service': ac,
  'Refrigerator Repair': refrigerator,
  'Washing Machine Repair': washingMachine,
  'Motor Repair & Rewinding': motor,
  'Fan Repair & Installation': fan,
  'House Wiring': houseWiring,
  'All Electric Works': allElectricWork,
  'Microwave Repair': microwave,
  'Preventive Maintenance': preventiveMaintenance,
  'Multi-appliance Service': multiApplianceService,
  'Other Home Appliances': otherAppliance
};

// Helper: pick uploaded photo or auto-fallback based on selected category
const getPartnerImage = (partnerOrCategories, uploadedUrl) => {
  if (uploadedUrl) {
    return uploadedUrl.startsWith('data:') ? uploadedUrl : getImageUrl(uploadedUrl);
  }
  const catString = Array.isArray(partnerOrCategories)
    ? partnerOrCategories[0] || ''
    : partnerOrCategories || '';

  const firstCat = catString.split(',')[0].trim();
  return CATEGORY_DEFAULT_IMAGES[firstCat] || otherAppliance;
};

const CATEGORIES = [
  { id: 'All', label: 'All Services', icon: '⚡' },
  { id: 'AC Repair & Service', label: 'AC Repair', icon: '❄️' },
  { id: 'Refrigerator Repair', label: 'Refrigerator', icon: '🧊' },
  { id: 'Washing Machine Repair', label: 'Washing Machine', icon: '🧺' },
  { id: 'Motor Repair & Rewinding', label: 'Motor Repair', icon: '🔄' },
  { id: 'Fan Repair & Installation', label: 'Fan Repair', icon: '🪭' },
  { id: 'House Wiring', label: 'House Wiring', icon: '⚡' },
  { id: 'All Electric Works', label: 'Electric Works', icon: '🛠️' },
  { id: 'Microwave Repair', label: 'Microwave', icon: '📻' },
  { id: 'Multi-appliance Service', label: 'Multi-Appliance', icon: '🧰' }
];

// Explicit high-contrast styles so typed text is clearly visible inside the modal
const FIELD_LABEL_STYLE = {
  color: '#1e293b',
  fontWeight: 700,
  fontSize: '0.88rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px'
};

const FIELD_INPUT_STYLE = {
  color: '#0f172a',
  backgroundColor: '#ffffff',
  border: '1.5px solid #cbd5e1',
  borderRadius: '8px',
  padding: '10px 12px',
  width: '100%',
  boxSizing: 'border-box',
  fontSize: '0.94rem',
  outline: 'none'
};

export default function Partners() {
  const location = useLocation();
  const [partners, setPartners] = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [partnersError, setPartnersError] = useState('');

  // Search & Filter states
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [activeCategory, setActiveCategory] = useState('All');

  // Registration Form & Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  // Multi-select dropdown state
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const catDropdownRef = useRef(null);

  // Partner Details Modal State
  const [selectedPartner, setSelectedPartner] = useState(null);

  const isPartnerLoggedIn = Boolean(localStorage.getItem('partnerToken'));

  useEffect(() => {
    let active = true;
    API.get('/api/businesses')
      .then((response) => {
        if (active) setPartners(response.data.data || []);
      })
      .catch(() => {
        if (active) setPartnersError('We could not load partner listings. Please try again later.');
      })
      .finally(() => {
        if (active) setPartnersLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Auto-open Business Form modal & prefill data when coming from Partner Dashboard
  useEffect(() => {
    const shouldOpen =
      location.hash === '#partner-form' ||
      Boolean(location.state?.openBusinessForm);

    if (!shouldOpen) return;

    let prefill = location.state?.partnerPrefill || null;
    if (!prefill) {
      try {
        const savedPartner = localStorage.getItem('partnerData');
        if (savedPartner) {
          const parsed = JSON.parse(savedPartner);
          prefill = {
            businessName: parsed.fullName || parsed.userId || '',
            ownerName: parsed.fullName || '',
            phone: parsed.phone || '',
            city: parsed.city || '',
            serviceCategory: parsed.serviceCategory || ''
          };
        }
      } catch {
        prefill = null;
      }
    }

    if (prefill) {
      const matchedCategories = prefill.serviceCategory
        ? Array.from(
            new Set(
              prefill.serviceCategory
                .split(',')
                .map((s) => s.trim())
                .map((cat) => CATEGORY_ALIAS_MAP[cat] || cat)
                .filter((cat) => ALL_SERVICE_OPTIONS.includes(cat))
            )
          )
        : [];

      setForm((prev) => ({
        ...prev,
        businessName: prefill.businessName || prev.businessName,
        ownerName: prefill.ownerName || prev.ownerName,
        phone: prefill.phone || prev.phone,
        city: prefill.city || prev.city,
        serviceCategories:
          matchedCategories.length > 0
            ? matchedCategories
            : prev.serviceCategories
      }));
    }

    setMessage(null);
    setIsCatDropdownOpen(false);
    setIsFormOpen(true);
  }, [location]);

  // Close category dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target)) {
        setIsCatDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // Handle escape key and scroll lock for both modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedPartner(null);
        setIsFormOpen(false);
        setIsCatDropdownOpen(false);
      }
    };
    if (selectedPartner || isFormOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [selectedPartner, isFormOpen]);

  const handleImageChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setImage(selected);
    setImagePreview(selected ? URL.createObjectURL(selected) : '');
  };

  const handleCategoryToggle = (service) => {
    setForm((prev) => {
      const exists = prev.serviceCategories.includes(service);
      if (exists) {
        return {
          ...prev,
          serviceCategories: prev.serviceCategories.filter((item) => item !== service)
        };
      }
      return {
        ...prev,
        serviceCategories: [...prev.serviceCategories, service]
      };
    });
  };

  const getSelectedCategoriesLabel = () => {
    if (form.serviceCategories.length === 0) return 'Choose one or more service categories';
    if (form.serviceCategories.length === 1) return form.serviceCategories[0];
    return `${form.serviceCategories.length} selected (${form.serviceCategories[0]}...)`;
  };

  const handleOpenFormModal = () => {
    setMessage(null);
    setIsCatDropdownOpen(false);
    setIsFormOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormOpen(false);
    setIsCatDropdownOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.serviceCategories.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least 1 service category.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const data = new FormData();
      data.append('businessName', form.businessName);
      data.append('ownerName', form.ownerName);
      data.append('phone', form.phone);
      data.append('email', form.email);
      data.append('state', form.state);
      data.append('city', form.city);
      data.append('address', form.address);
      data.append('serviceCategory', form.serviceCategories.join(', '));
      data.append('description', form.description);
      data.append('serviceAreas', form.serviceAreas);
      data.append('experienceYears', form.experienceYears);
      data.append('serviceHours', form.serviceHours);
      data.append('priceRange', form.priceRange);

      if (image) {
        data.append('image', image);
      }

      const response = await API.post('/api/businesses/register', data);
      setMessage({ type: 'success', text: response.data.message || 'Partner registration submitted successfully!' });
      setForm(INITIAL_FORM);
      setImage(null);
      setImagePreview('');
      setIsCatDropdownOpen(false);
      event.target.reset();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Your listing could not be submitted. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Unique cities for dropdown filter
  const availableCities = [
    'All',
    ...Array.from(
      new Set(
        partners
          .map((p) => (p.city || '').trim())
          .filter(Boolean)
      )
    )
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(search);
  };

  const handleResetFilters = () => {
    setSearch('');
    setAppliedSearch('');
    setCityFilter('All');
    setActiveCategory('All');
  };

  // Multi-Filter: Active Category + City + Text Search
  const normalizedSearch = (appliedSearch || search).trim().toLowerCase();
  const visiblePartners = partners.filter((partner) => {
    const matchesCategory =
      activeCategory === 'All' ||
      (partner.serviceCategory &&
        partner.serviceCategory.toLowerCase().includes(activeCategory.toLowerCase()));

    const matchesCity =
      cityFilter === 'All' ||
      (partner.city || '').trim().toLowerCase() === cityFilter.toLowerCase();

    const matchesSearch =
      !normalizedSearch ||
      [
        partner.businessName,
        partner.ownerName,
        partner.city,
        partner.state,
        partner.serviceCategory
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedSearch));

    return matchesCategory && matchesCity && matchesSearch;
  });

  // Preview photo: uploaded photo if chosen, otherwise auto-photo for first selected category
  const effectivePreview =
    imagePreview ||
    (form.serviceCategories.length > 0
      ? getPartnerImage(form.serviceCategories, '')
      : '');

  return (
    <main className="partners-page">
      <header className="partners-nav">
        <Link to="/" className="partners-logo">
          <img src={logo} alt="Chintu Cool logo" />
          <span>Chintu Cool AC Service</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/partners" aria-current="page">Partners</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/contact">Contact</Link>
          <Link
            to={isPartnerLoggedIn ? '/partner/dashboard' : '/partner/login'}
            style={{
              backgroundColor: '#0284c7',
              color: '#ffffff',
              padding: '7px 14px',
              borderRadius: '8px',
              fontWeight: 800,
              textDecoration: 'none'
            }}
          >
            {isPartnerLoggedIn ? 'My Dashboard' : 'Partner Login'}
          </Link>
        </nav>
      </header>

      <section className="partners-hero">
        <p className="partners-eyebrow">LOCAL APPLIANCE & ELECTRICAL EXPERTS</p>
        <h1>Meet trusted service partners near you</h1>
        <p>Explore verified technicians, motor winders, and appliance specialists, or list your service business in our directory.</p>
        <button
          type="button"
          className="partners-primary-button"
          onClick={handleOpenFormModal}
          style={{ border: 'none', cursor: 'pointer' }}
        >
          List your business
        </button>
      </section>

      <section className="partners-directory" aria-labelledby="directory-title">
        <div className="partners-section-heading">
          <div>
            <p className="partners-eyebrow">OUR NETWORK</p>
            <h2 id="directory-title">Service partners</h2>
          </div>
          <button
            type="button"
            className="partners-primary-button"
            onClick={handleOpenFormModal}
            style={{ border: 'none', cursor: 'pointer' }}
          >
            + List your business
          </button>
        </div>

        {/* Search & Filter Bar */}
        <form
          onSubmit={handleSearchSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '12px',
            background: '#ffffff',
            padding: '16px',
            borderRadius: '14px',
            border: '1.5px solid #e2e8f0',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)',
            marginBottom: '20px',
            alignItems: 'center'
          }}
        >
          <input
            type="search"
            placeholder="Search by technician / business name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setAppliedSearch(e.target.value);
            }}
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.9rem',
              outline: 'none',
              width: '100%',
              boxSizing: 'border-box',
              color: '#0f172a',
              backgroundColor: '#ffffff'
            }}
          />

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              border: '1.5px solid #cbd5e1',
              fontSize: '0.9rem',
              background: '#f8fafc',
              color: '#0f172a',
              fontWeight: 600,
              outline: 'none',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city === 'All' ? 'All Cities' : city}
              </option>
            ))}
          </select>

          <select
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            style={{
              padding: '11px 14px',
              borderRadius: '10px',
              border: '1.5px solid #0284c7',
              fontSize: '0.9rem',
              background: '#eff6ff',
              color: '#0369a1',
              fontWeight: 700,
              outline: 'none',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.id === 'All' ? 'All Services' : cat.id}
              </option>
            ))}
          </select>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="submit"
              className="partners-primary-button"
              style={{ flex: 1, padding: '11px 16px', cursor: 'pointer', whiteSpace: 'nowrap', border: 'none' }}
            >
              🔍 Search
            </button>
            {(search || cityFilter !== 'All' || activeCategory !== 'All') && (
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #fca5a5',
                  background: '#fef2f2',
                  color: '#dc2626',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Quick Category Tabs with all Service Categories */}
        <div className="partner-category-tabs" role="tablist" aria-label="Filter partners by service">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            const count =
              cat.id === 'All'
                ? partners.length
                : partners.filter((p) =>
                  p.serviceCategory?.toLowerCase().includes(cat.id.toLowerCase())
                ).length;

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`partner-tab-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span className="tab-icon" aria-hidden="true">{cat.icon}</span>
                <span className="tab-label">{cat.label}</span>
                <span className="tab-badge">{count}</span>
              </button>
            );
          })}
        </div>

        {partnersLoading ? (
          <p className="partners-state">Loading approved partners…</p>
        ) : partnersError ? (
          <p className="partners-state partners-error">{partnersError}</p>
        ) : visiblePartners.length ? (
          <div className="partners-grid">
            {visiblePartners.map((partner) => (
              <article className="partner-card" key={partner._id}>
                <img
                  className="partner-image"
                  src={getPartnerImage(partner.serviceCategory, partner.imageUrl)}
                  alt={`${partner.businessName} workshop`}
                  style={{ objectFit: 'cover' }}
                />
                <div className="partner-card-body">
                  <p className="partner-category">{partner.serviceCategory}</p>
                  <h3>{partner.businessName}</h3>
                  <p className="partner-technician">Technician: {partner.ownerName}</p>
                  <p className="partner-location">📍 {[partner.city, partner.state].filter(Boolean).join(', ')}</p>

                  {partner.description && (
                    <p className="partner-description">
                      {partner.description.length > 110
                        ? `${partner.description.slice(0, 110)}...`
                        : partner.description}
                    </p>
                  )}

                  <div className="partner-details">
                    {partner.experienceYears > 0 && <span>{partner.experienceYears} years’ exp</span>}
                    {partner.priceRange && <span>Pricing: {partner.priceRange}</span>}
                  </div>

                  <div className="partner-actions">
                    <button
                      type="button"
                      className="partner-view-detail-btn"
                      onClick={() => setSelectedPartner(partner)}
                    >
                      View Details 🔍
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="partners-empty">
            <span aria-hidden="true">🛠️</span>
            <h3>{normalizedSearch || cityFilter !== 'All' || activeCategory !== 'All' ? 'No matching partners found' : 'Be the first service partner'}</h3>
            <p>
              {normalizedSearch || cityFilter !== 'All' || activeCategory !== 'All'
                ? 'Try picking another service tab, city, or searching for another name.'
                : 'New technician profiles will appear here after administrator verification.'}
            </p>
          </div>
        )}
      </section>

      {/* VIEW DETAILS MODAL */}
      {selectedPartner && (
        <div className="partner-modal-overlay" onClick={() => setSelectedPartner(null)} role="dialog" aria-modal="true">
          <div className="partner-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="partner-modal-close"
              onClick={() => setSelectedPartner(null)}
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="partner-modal-header">
              <img
                className="partner-modal-image"
                src={getPartnerImage(selectedPartner.serviceCategory, selectedPartner.imageUrl)}
                alt={selectedPartner.businessName}
                style={{ objectFit: 'cover' }}
              />
              <div className="partner-modal-header-info">
                <span className="partner-category">{selectedPartner.serviceCategory}</span>
                <h2>{selectedPartner.businessName}</h2>
                <p className="partner-technician"><strong>Lead Technician:</strong> {selectedPartner.ownerName}</p>
                <p className="partner-location">📍 {[selectedPartner.address, selectedPartner.city, selectedPartner.state].filter(Boolean).join(', ')}</p>
              </div>
            </div>

            <div className="partner-modal-body">
              <div className="partner-modal-section">
                <h4>About Business</h4>
                <p>{selectedPartner.description || 'No detailed description provided by the business owner.'}</p>
              </div>

              <div className="partner-modal-meta-grid">
                {selectedPartner.experienceYears > 0 && (
                  <div className="partner-meta-item">
                    <strong>Experience:</strong>
                    <span>{selectedPartner.experienceYears} Years</span>
                  </div>
                )}
                {selectedPartner.priceRange && (
                  <div className="partner-meta-item">
                    <strong>Typical Pricing:</strong>
                    <span>{selectedPartner.priceRange}</span>
                  </div>
                )}
                {selectedPartner.serviceHours && (
                  <div className="partner-meta-item">
                    <strong>Service Hours:</strong>
                    <span>{selectedPartner.serviceHours}</span>
                  </div>
                )}
                {selectedPartner.serviceAreas && (
                  <div className="partner-meta-item">
                    <strong>Areas Served:</strong>
                    <span>{selectedPartner.serviceAreas}</span>
                  </div>
                )}
              </div>

              {/* Email Action Button (if provided) */}
              {selectedPartner.email && (
                <div className="partner-modal-actions">
                  <a className="partner-email-button" href={`mailto:${selectedPartner.email}`}>
                    ✉️ Email
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* POPUP PARTNER REGISTRATION MODAL (OPENS ON "LIST YOUR BUSINESS" CLICK OR #partner-form) */}
      {isFormOpen && (
        <div
          className="partner-modal-overlay"
          onClick={handleCloseFormModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="list-business-title"
        >
          <div
            className="partner-modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '820px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '28px',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              borderRadius: '16px'
            }}
          >
            <button
              type="button"
              className="partner-modal-close"
              onClick={handleCloseFormModal}
              aria-label="Close registration form"
            >
              ✕
            </button>

            <div className="partner-form-intro" style={{ marginBottom: '20px', textAlign: 'left' }}>
              <p className="partners-eyebrow">GROW WITH OUR NETWORK</p>
              <h2 id="list-business-title" style={{ color: '#0f172a', margin: '4px 0 8px' }}>
                Add your appliance service business
              </h2>
              <p style={{ color: '#475569', margin: 0 }}>
                Share your workshop details, pricing, and contact numbers. Verified listings appear in the directory.
              </p>
            </div>

            <form
              className="partner-form"
              onSubmit={handleSubmit}
              style={{
                margin: 0,
                boxShadow: 'none',
                border: 'none',
                padding: 0,
                backgroundColor: '#ffffff',
                color: '#0f172a'
              }}
            >
              <div className="partner-form-grid">
                <label style={FIELD_LABEL_STYLE}>
                  Business name *
                  <input
                    required
                    maxLength="120"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Technician / owner name *
                  <input
                    required
                    maxLength="100"
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Phone number *
                  <input
                    required
                    type="tel"
                    maxLength="20"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Email
                  <input
                    type="email"
                    maxLength="150"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  State *
                  <input
                    required
                    maxLength="80"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  City *
                  <input
                    required
                    maxLength="80"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Street address
                  <input
                    maxLength="200"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>

                {/* MULTI-SELECT SERVICE CATEGORY CHECKLIST DROPDOWN */}
                <div ref={catDropdownRef} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ color: '#0284c7', fontWeight: 800, fontSize: '0.86rem' }}>
                    Service categories * (Select multiple)
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsCatDropdownOpen((prev) => !prev)}
                    style={{
                      backgroundColor: '#eff6ff',
                      color: '#0369a1',
                      border: '2px solid #0284c7',
                      fontWeight: 800,
                      borderRadius: '10px',
                      padding: '11px 14px',
                      outline: 'none',
                      cursor: 'pointer',
                      fontSize: '0.92rem',
                      boxShadow: '0 0 0 3px rgba(2, 132, 199, 0.15)',
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      textAlign: 'left'
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {getSelectedCategoriesLabel()}
                    </span>
                    <span style={{ fontSize: '0.75rem', marginLeft: '8px' }}>
                      {isCatDropdownOpen ? '▲' : '▼'}
                    </span>
                  </button>

                  {isCatDropdownOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        marginTop: '6px',
                        backgroundColor: '#ffffff',
                        border: '1.5px solid #0284c7',
                        borderRadius: '10px',
                        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        zIndex: 100,
                        padding: '6px'
                      }}
                    >
                      {/* Select All & Clear Controls */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 8px 8px',
                          borderBottom: '1px solid #e2e8f0',
                          marginBottom: '6px',
                          position: 'sticky',
                          top: '-6px',
                          backgroundColor: '#ffffff',
                          zIndex: 2
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              serviceCategories: [...ALL_SERVICE_OPTIONS]
                            }))
                          }
                          style={{
                            flex: 1,
                            padding: '6px 10px',
                            borderRadius: '6px',
                            border: '1px solid #0284c7',
                            backgroundColor: '#eff6ff',
                            color: '#0369a1',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            cursor: 'pointer'
                          }}
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              serviceCategories: []
                            }))
                          }
                          style={{
                            flex: 1,
                            padding: '6px 10px',
                            borderRadius: '6px',
                            border: '1px solid #fca5a5',
                            backgroundColor: '#fef2f2',
                            color: '#dc2626',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            cursor: 'pointer'
                          }}
                        >
                          Clear
                        </button>
                      </div>

                      {ALL_SERVICE_OPTIONS.map((service) => {
                        const isChecked = form.serviceCategories.includes(service);
                        return (
                          <label
                            key={service}
                            style={{
                              display: 'flex',
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'flex-start',
                              gap: '10px',
                              padding: '9px 12px',
                              borderRadius: '7px',
                              cursor: 'pointer',
                              margin: 0,
                              width: '100%',
                              textAlign: 'left',
                              backgroundColor: isChecked ? '#eff6ff' : '#ffffff',
                              color: isChecked ? '#0369a1' : '#1e293b',
                              fontWeight: isChecked ? 800 : 600,
                              fontSize: '0.86rem'
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleCategoryToggle(service)}
                              style={{
                                width: '16px',
                                height: '16px',
                                accentColor: '#0284c7',
                                cursor: 'pointer',
                                flexShrink: 0,
                                margin: 0
                              }}
                            />
                            <span style={{ flex: 1, textAlign: 'left' }}>{service}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                <label style={FIELD_LABEL_STYLE}>
                  Years of experience
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Service area
                  <input
                    maxLength="200"
                    placeholder="Neighbourhoods or sectors served"
                    value={form.serviceAreas}
                    onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Working hours
                  <input
                    maxLength="100"
                    placeholder="e.g. Mon–Sat, 9 am–7 pm"
                    value={form.serviceHours}
                    onChange={(e) => setForm({ ...form, serviceHours: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label style={FIELD_LABEL_STYLE}>
                  Typical price range
                  <input
                    maxLength="100"
                    placeholder="e.g. Starting from ₹499"
                    value={form.priceRange}
                    onChange={(e) => setForm({ ...form, priceRange: e.target.value })}
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label className="partner-full-width" style={FIELD_LABEL_STYLE}>
                  About your business *
                  <textarea
                    required
                    rows="4"
                    maxLength="1500"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe your background, specialty brands, and service warranties."
                    style={FIELD_INPUT_STYLE}
                  />
                </label>
                <label className="partner-full-width" style={FIELD_LABEL_STYLE}>
                  Business photo (optional)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    style={{
                      ...FIELD_INPUT_STYLE,
                      backgroundColor: '#f8fafc',
                      border: '1.5px dashed #cbd5e1',
                      padding: '8px'
                    }}
                  />
                  <small style={{ color: '#475569', fontWeight: 500 }}>
                    Upload workshop or technician photo (JPG, PNG, or WEBP up to 5 MB). If skipped, a photo matching your selected service category is added automatically.
                  </small>
                </label>
              </div>

              {effectivePreview && (
                <div style={{ marginTop: '12px' }}>
                  <img className="partner-upload-preview" src={effectivePreview} alt="Selected business preview" />
                  {!imagePreview && (
                    <small style={{ display: 'block', color: '#0369a1', fontWeight: 700, marginTop: '4px' }}>
                      Auto-selected photo for {form.serviceCategories[0]}
                    </small>
                  )}
                </div>
              )}

              {message && <p className={`partner-form-message ${message.type}`} role="status">{message.text}</p>}
              <button className="partners-primary-button" type="submit" disabled={submitting} style={{ border: 'none', cursor: 'pointer' }}>
                {submitting ? 'Submitting…' : 'Submit for review'}
              </button>
              <p className="partner-review-note" style={{ color: '#475569' }}>
                Your listing is verified by our team before publishing publicly.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="logo">
              <img src={logo} alt="Chintu AC Cool Care" className="logo-img" />
              <span className="logo-text">Chintu Cool AC Service</span>
            </Link>
            <p>Your dependable neighborhood technician network for air conditioning, cooling refrigeration, electrical motors, fans, wiring, and home laundry systems.</p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/services">Services</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-col">
            <h4>Direct Contacts</h4>
            <a href="tel:+919354397318">📞 +91 93543 97318</a>
            <a href="tel:+918506994651">📞 +91 85069 94651</a>
            <a href="mailto:gaurav25543@gmail.com">✉️ gaurav25543@gmail.com</a>
          </div>

          <div className="footer-col">
            <h4>Operational Headquarters</h4>
            <p>📍M-12 Sector 11 , Noida</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Chintu Cool AC Service. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}