import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import API, { getImageUrl } from "../api";
import "./Home.css";

// Banner images
import banner1 from "../assets/2.jpeg";
import banner2 from "../assets/3.jpeg";
import banner3 from "../assets/4.jpeg";
import banner4 from "../assets/5.jpeg";
import banner5 from "../assets/6.jpeg";
import banner6 from "../assets/7.jpeg";
import banner7 from "../assets/8.jpeg";
import logo from "../assets/logo.jpeg";

// Service default images for technicians who didn't upload a photo
import ac from "../assets/ac.jpg";
import fan from "../assets/fan.webp";
import washingMachine from "../assets/washing machine.avif";
import refrigerator from "../assets/refrigerator.jpg";
import motor from "../assets/motor.jpg";
import microwave from "../assets/micro wave.avif";
import houseWiring from "../assets/house wiring.webp";
import preventiveMaintenance from "../assets/preventive maintenance.webp";

const CATEGORY_DEFAULT_IMAGES = {
  "AC Repair & Service": ac,
  "Refrigerator Repair": refrigerator,
  "Washing Machine Repair": washingMachine,
  "Motor Repair & Rewinding": motor,
  "Fan Repair & Installation": fan,
  "House Wiring": houseWiring,
  "All Electric Works": logo,
  "Microwave Repair": microwave,
  "Preventive Maintenance": preventiveMaintenance,
  "Multi-appliance Service": logo,
  "Other Home Appliances": logo
};

const getTechnicianImage = (serviceCategory, uploadedUrl) => {
  if (uploadedUrl) {
    return uploadedUrl.startsWith("data:") ? uploadedUrl : getImageUrl(uploadedUrl);
  }
  const firstCat = (serviceCategory || "").split(",")[0].trim();
  return CATEGORY_DEFAULT_IMAGES[firstCat] || logo;
};

// 29 States & UT fixed list
const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi (NCT)"
];

// Multi-select Service Options for Booking Form
const BOOKING_SERVICE_OPTIONS = [
  { value: "AC Services", label: "AC Services (Installation / Repair / Gas Charging)" },
  { value: "Refrigerator Repair", label: "Refrigerator Repair (Single / Double Door / Deep Freeze)" },
  { value: "Washing Machine Repair", label: "Washing Machine Repair (Automatic / Semi-Automatic)" },
  { value: "Motor Repair & Rewinding", label: "Motor (Water Pump / Cooler Motor / Submersible)" },
  { value: "Fan Repair & Installation", label: "Fan (Ceiling Fan / Exhaust / Table Fan)" },
  { value: "House Wiring", label: "House Wiring (New Wiring / Short Circuit / MCB)" },
  { value: "All Electric Works", label: "All Electric Works (Switchboard, Inverter, Earthing, Lights)" },
  { value: "Preventive Maintenance", label: "Preventive Maintenance & Inspection" },
  { value: "Other", label: "Other Home Appliances" }
];

export default function Home() {
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    state: "",
    city: "",
    selectedServices: ["AC Services"],
    date: getTodayDate(),
    message: ""
  });

  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const serviceDropdownRef = useRef(null);

  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Blogs State
  const [latestBlogs, setLatestBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);

  // Partner Products State
  const [partnerProducts, setPartnerProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Technicians / Partners State
  const [technicians, setTechnicians] = useState([]);
  const [techLoading, setTechLoading] = useState(true);
  const [selectedTechnician, setSelectedTechnician] = useState(null);

  // Slider banner state
  const bannerImages = [banner1, banner2, banner3, banner4, banner5, banner6, banner7];
  const [currentSlide, setCurrentSlide] = useState(0);

  // Close service dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (serviceDropdownRef.current && !serviceDropdownRef.current.contains(e.target)) {
        setIsServiceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Escape key & scroll lock for technician profile modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedTechnician(null);
    };
    if (selectedTechnician) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [selectedTechnician]);

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % bannerImages.length);
    }, 4000);

    return () => clearInterval(slideInterval);
  }, [bannerImages.length]);

  // Fetch published blogs for Home page
  useEffect(() => {
    const fetchHomeBlogs = async () => {
      try {
        setBlogsLoading(true);
        const res = await API.get("/api/blogs?status=Published");
        const allBlogs = res.data.data || res.data || [];
        const published = allBlogs
          .filter((b) => !b.status || b.status === "Published")
          .slice(0, 3);
        setLatestBlogs(published);
      } catch (err) {
        try {
          const fallbackRes = await API.get("/api/admin/blogs");
          const blogsData = fallbackRes.data.data || [];
          const published = blogsData
            .filter((b) => b.status === "Published")
            .slice(0, 3);
          setLatestBlogs(published);
        } catch (innerErr) {
          console.error("Home blog fetch error:", innerErr);
        }
      } finally {
        setBlogsLoading(false);
      }
    };

    fetchHomeBlogs();
  }, []);

  // Fetch public partner products for Home page
  useEffect(() => {
    const fetchPartnerProducts = async () => {
      try {
        setProductsLoading(true);
        const res = await API.get("/api/partner/products/public");
        setPartnerProducts(res.data?.data || []);
      } catch (err) {
        console.error("Home partner products fetch error:", err);
      } finally {
        setProductsLoading(false);
      }
    };

    fetchPartnerProducts();
  }, []);

  // Fetch approved Technicians / Partners for Home page
  useEffect(() => {
    const fetchTechnicians = async () => {
      try {
        setTechLoading(true);
        const res = await API.get("/api/businesses");
        setTechnicians(res.data?.data || []);
      } catch (err) {
        console.error("Home technicians fetch error:", err);
      } finally {
        setTechLoading(false);
      }
    };

    fetchTechnicians();
  }, []);

  // Match products belonging to the selected technician
  const getProductsForTechnician = (tech) => {
    if (!tech) return [];
    const techPhone = (tech.phone || "").replace(/\D/g, "").slice(-10);
    const techOwner = (tech.ownerName || "").trim().toLowerCase();
    const techBiz = (tech.businessName || "").trim().toLowerCase();

    return partnerProducts.filter((item) => {
      const pPhone = (item.partner?.phone || "").replace(/\D/g, "").slice(-10);
      const pName = (item.partner?.fullName || "").trim().toLowerCase();
      const pUserId = (item.partnerUserId || "").trim().toLowerCase();

      if (techPhone && pPhone && techPhone === pPhone) return true;
      if (techOwner && pName && techOwner === pName) return true;
      if (techBiz && pName && techBiz === pName) return true;
      if (techOwner && pUserId && pUserId.includes(techOwner)) return true;
      return false;
    });
  };

  const selectedTechProducts = getProductsForTechnician(selectedTechnician);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? bannerImages.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
  };

  const services = [
    {
      icon: "❄️",
      title: "AC Services",
      description: "Installation, deep cleaning, piping, and fast repair for split & window ACs."
    },
    {
      icon: "🧊",
      title: "Refrigerator Repair",
      description: "Single, double door & side-by-side fridge cooling, compressor & gas leak fixes."
    },
    {
      icon: "🧺",
      title: "Washing Machine Repair",
      description: "Comprehensive repair for front-load, top-load, and semi-automatic washing machines."
    },
    {
      icon: "🔄",
      title: "Motor Repair & Rewinding",
      description: "Water pump, cooler motor, and submersible motor inspection, winding & repair."
    },
    {
      icon: "🪭",
      title: "Fan Repair & Installation",
      description: "Ceiling fan, exhaust fan, table fan capacitor replacement, noise fix & fitting."
    },
    {
      icon: "⚡",
      title: "House Wiring",
      description: "New house electrical piping, full wiring, short circuit diagnosis & MCB board setup."
    },
    {
      icon: "🛠️",
      title: "All Electric Works",
      description: "Switchboard fitting, inverter-battery wiring, lights, earthing & general electric repairs."
    },
    {
      icon: "⚙️",
      title: "Preventive Maintenance",
      description: "Routine checkups and servicing for optimal cooling, power efficiency, and long appliance life."
    }
  ];

  // Show max 5 technicians on Home page; rest are on /partners
  const homeTechnicians = technicians.slice(0, 5);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleServiceToggle = (serviceValue) => {
    setFormData((prev) => {
      const exists = prev.selectedServices.includes(serviceValue);
      if (exists) {
        return {
          ...prev,
          selectedServices: prev.selectedServices.filter((s) => s !== serviceValue)
        };
      }
      return {
        ...prev,
        selectedServices: [...prev.selectedServices, serviceValue]
      };
    });
  };

  const getSelectedServicesText = () => {
    if (formData.selectedServices.length === 0) return "Select Services...";
    if (formData.selectedServices.length === 1) return formData.selectedServices[0];
    return `${formData.selectedServices.length} services selected (${formData.selectedServices[0]}...)`;
  };

  const handleOpenModalWithService = (serviceTitle = "AC Services") => {
    setFormData((prev) => ({
      ...prev,
      selectedServices: [serviceTitle],
      date: prev.date || getTodayDate()
    }));
    setIsServiceDropdownOpen(false);
    setStatus("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsServiceDropdownOpen(false);
    setStatus("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.selectedServices.length === 0) {
      setStatus("Please select at least 1 service.");
      return;
    }

    setLoading(true);
    setStatus("");
    try {
      const payload = {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        state: formData.state,
        city: formData.city,
        serviceType: formData.selectedServices.join(", "),
        date: formData.date,
        message: formData.message
      };

      const res = await API.post("/api/inquiries", payload);
      if (res.data.success) {
        setStatus(res.data.message || "Booking request confirmed successfully!");
        setFormData({
          name: "",
          mobile: "",
          email: "",
          state: "",
          city: "",
          selectedServices: ["AC Services"],
          date: getTodayDate(),
          message: ""
        });
        setIsServiceDropdownOpen(false);
      }
    } catch (err) {
      setStatus(err.response?.data?.message || "Failed to submit inquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-container">
      {/* Top Navbar */}
      <header className="navbar">
        <div className="logo">
          <img src={logo} alt="Chintu AC Cool Care" className="logo-img" />
          <span className="logo-text">Chintu Cool AC Service</span>
        </div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/partners">Technicians</Link>
          <Link to="/partner/signup">Partners</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/admin/dashboard" className="admin-link">Admin Portal</Link>
        </nav>
        <a className="call-btn" href="tel:+919354397318">
          📞 Call Now
        </a>
      </header>

      {/* Promotional Strip */}
      <div className="promo-banner">
        <div className="promo-content">
          <span>🔥 Special Offer!</span> Up to 20% OFF on AC Cleaning, Motors, House Wiring & Appliance Repairs.
        </div>
        <button onClick={() => handleOpenModalWithService()} className="promo-btn">
          Claim Offer
        </button>
      </div>

      {/* FIXED-SIZE IMAGE SLIDER (FULL BANNER VISIBLE, NO CROPPING) */}
      <section
        className="banner-slider-container"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "100%",
          height: "clamp(220px, 38vw, 460px)",
          overflow: "hidden",
          backgroundColor: "#0f172a"
        }}
      >
        <div
          className="banner-slider"
          style={{ width: "100%", height: "100%", position: "relative" }}
        >
          {bannerImages.map((img, index) => (
            <div
              key={index}
              className={`slide ${index === currentSlide ? "active" : ""}`}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: index === currentSlide ? 1 : 0,
                transition: "opacity 0.6s ease",
                pointerEvents: index === currentSlide ? "auto" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <img
                src={img}
                alt={`Appliance Service Banner ${index + 1}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "center",
                  display: "block"
                }}
              />
            </div>
          ))}
        </div>

        <button className="slider-btn prev-btn" onClick={handlePrevSlide}>❮</button>
        <button className="slider-btn next-btn" onClick={handleNextSlide}>❯</button>

        <div className="slider-dots">
          {bannerImages.map((_, index) => (
            <span
              key={index}
              className={`dot ${index === currentSlide ? "active" : ""}`}
              onClick={() => setCurrentSlide(index)}
            ></span>
          ))}
        </div>
      </section>

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <p className="tagline">EXPERT APPLIANCE & ELECTRICAL CARE</p>
          <h1>Reliable Doorstep Appliance & Electric Repair</h1>
          <p>
            AC, Refrigerator, Washing Machine, Motors, Fans, and Complete House Wiring by Certified Technicians with genuine spare parts and fast diagnosis.
          </p>

          <div className="hero-buttons">
            <button onClick={() => handleOpenModalWithService()} className="primary-btn">
              Book a Service
            </button>
            <a href="#services" className="secondary-btn">
              View Services
            </a>
          </div>

          <div className="trust">
            <div>
              <strong>10+</strong>
              <small>Years Experience</small>
            </div>
            <div>
              <strong>8,000+</strong>
              <small>Services Completed</small>
            </div>
            <div>
              <strong>4.9 ★</strong>
              <small>Customer Rating</small>
            </div>
          </div>
        </div>

        <div className="hero-card">
          <div className="ac-circle">⚡</div>
          <h3>Express Care</h3>
          <p>Fast • Reliable • Affordable</p>
          <a
            href="https://wa.me/919354397318?text=Hello,%20I%20need%20urgent%20repair%20service"
            target="_blank"
            rel="noreferrer"
            className="hero-wa-btn"
          >
            Chat on WhatsApp
          </a>
        </div>
      </section>

      {/* Services Grid Section (ICONS CENTERED) */}
      <section className="services" id="services">
        <div className="section-heading">
          <p className="tagline">OUR SERVICES</p>
          <h2>Complete Home Appliance & Electrical Solutions</h2>
          <p>
            From AC and Fridge maintenance to water motors, ceiling fans, and full house electrical wiring.
          </p>
        </div>

        <div className="service-grid">
          {services.map((service, index) => (
            <div
              className="service-card"
              key={index}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center"
              }}
            >
              <div
                className="service-icon"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 14px"
                }}
              >
                {service.icon}
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <button
                onClick={() => handleOpenModalWithService(service.title)}
                className="service-book-btn"
                style={{ marginTop: "auto" }}
              >
                Book Now →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* OUR TECHNICIANS SECTION (SHOW 5 ON HOME) */}
      <section
        id="our-technicians"
        style={{
          padding: "56px 24px",
          maxWidth: "1200px",
          margin: "0 auto",
          width: "100%"
        }}
      >
        <div className="section-heading">
          <p className="tagline">OUR TECHNICIANS</p>
          <h2>Meet Our Verified Technicians &amp; Partners</h2>
          <p>Trusted specialists ready for doorstep AC, fridge, washing machine, motor, and electrical repairs.</p>
        </div>

        {/* Technician Cards (Max 5 on Home) */}
        {techLoading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
            Loading technicians...
          </div>
        ) : homeTechnicians.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: "20px",
              marginTop: "28px"
            }}
          >
            {homeTechnicians.map((tech) => (
              <div
                key={tech._id}
                style={{
                  background: "#ffffff",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "14px",
                  overflow: "hidden",
                  boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
                  display: "flex",
                  flexDirection: "column",
                  textAlign: "left"
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "170px",
                    backgroundColor: "#e2e8f0",
                    overflow: "hidden",
                    flexShrink: 0
                  }}
                >
                  <img
                    src={getTechnicianImage(tech.serviceCategory, tech.imageUrl)}
                    alt={tech.businessName || tech.ownerName}
                    style={{
                      width: "100%",
                      height: "170px",
                      objectFit: "cover",
                      display: "block"
                    }}
                  />
                </div>

                <div
                  style={{
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    gap: "6px"
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      alignSelf: "flex-start",
                      background: "#e0f2fe",
                      color: "#0369a1",
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      padding: "3px 9px",
                      borderRadius: "999px"
                    }}
                  >
                    {(tech.serviceCategory || "Service").split(",")[0].trim()}
                  </span>

                  <h3 style={{ margin: "2px 0 0", fontSize: "1.05rem", color: "#0f172a" }}>
                    {tech.businessName}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "#334155", fontWeight: 600 }}>
                    👤 {tech.ownerName}
                  </p>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "#64748b" }}>
                    📍 {[tech.city, tech.state].filter(Boolean).join(", ")}
                  </p>
                  {tech.experienceYears > 0 && (
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "#0284c7", fontWeight: 700 }}>
                      ⭐ {tech.experienceYears} years experience
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedTechnician(tech)}
                    className="service-book-btn"
                    style={{
                      width: "100%",
                      textAlign: "center",
                      marginTop: "auto",
                      paddingTop: "10px",
                      boxSizing: "border-box",
                      cursor: "pointer"
                    }}
                  >
                    View Profile →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
            No technicians listed yet.
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: "32px" }}>
          <Link to="/partners" className="home-blog-view-all">
            View All Technicians ({technicians.length}) →
          </Link>
        </div>
      </section>

      {/* DEDICATED TECHNICIAN PROFILE + PRODUCTS MODAL */}
      {selectedTechnician && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedTechnician(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "760px", width: "92%", maxHeight: "90vh", overflowY: "auto", padding: "24px", textAlign: "left" }}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedTechnician(null)}
              aria-label="Close profile modal"
            >
              ✕
            </button>

            {/* Profile Header */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "18px", alignItems: "center", marginBottom: "20px" }}>
              <img
                src={getTechnicianImage(selectedTechnician.serviceCategory, selectedTechnician.imageUrl)}
                alt={selectedTechnician.businessName || selectedTechnician.ownerName}
                style={{
                  width: "140px",
                  height: "140px",
                  borderRadius: "14px",
                  objectFit: "cover",
                  border: "2px solid #e2e8f0",
                  flexShrink: 0
                }}
              />
              <div style={{ flex: 1, minWidth: "200px" }}>
                <span
                  style={{
                    display: "inline-block",
                    background: "#e0f2fe",
                    color: "#0369a1",
                    fontSize: "0.75rem",
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: "999px",
                    marginBottom: "8px"
                  }}
                >
                  {selectedTechnician.serviceCategory}
                </span>
                <h2 style={{ margin: "0 0 6px", color: "#0f172a", fontSize: "1.4rem" }}>
                  {selectedTechnician.businessName}
                </h2>
                <p style={{ margin: "0 0 4px", color: "#334155", fontWeight: 600 }}>
                  👤 <strong>Lead Technician:</strong> {selectedTechnician.ownerName}
                </p>
                <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
                  📍 {[selectedTechnician.address, selectedTechnician.city, selectedTechnician.state].filter(Boolean).join(", ")}
                </p>
              </div>
            </div>

            {/* About Section */}
            <div style={{ background: "#f8fafc", padding: "14px 16px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "18px" }}>
              <h4 style={{ margin: "0 0 6px", color: "#0f172a" }}>About Business</h4>
              <p style={{ margin: 0, color: "#475569", fontSize: "0.92rem", lineHeight: 1.55 }}>
                {selectedTechnician.description || "No detailed description provided by the business owner."}
              </p>
            </div>

            {/* Meta Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px", marginBottom: "22px" }}>
              {selectedTechnician.experienceYears > 0 && (
                <div style={{ background: "#eff6ff", padding: "10px 12px", borderRadius: "10px" }}>
                  <small style={{ color: "#64748b", display: "block", fontWeight: 700 }}>Experience</small>
                  <strong style={{ color: "#0369a1" }}>{selectedTechnician.experienceYears} Years</strong>
                </div>
              )}
              {selectedTechnician.priceRange && (
                <div style={{ background: "#eff6ff", padding: "10px 12px", borderRadius: "10px" }}>
                  <small style={{ color: "#64748b", display: "block", fontWeight: 700 }}>Typical Pricing</small>
                  <strong style={{ color: "#0369a1" }}>{selectedTechnician.priceRange}</strong>
                </div>
              )}
              {selectedTechnician.serviceHours && (
                <div style={{ background: "#eff6ff", padding: "10px 12px", borderRadius: "10px" }}>
                  <small style={{ color: "#64748b", display: "block", fontWeight: 700 }}>Working Hours</small>
                  <strong style={{ color: "#0369a1" }}>{selectedTechnician.serviceHours}</strong>
                </div>
              )}
              {selectedTechnician.serviceAreas && (
                <div style={{ background: "#eff6ff", padding: "10px 12px", borderRadius: "10px" }}>
                  <small style={{ color: "#64748b", display: "block", fontWeight: 700 }}>Areas Served</small>
                  <strong style={{ color: "#0369a1" }}>{selectedTechnician.serviceAreas}</strong>
                </div>
              )}
            </div>

            {/* Listed Products for THIS Technician */}
            <div style={{ borderTop: "1.5px solid #e2e8f0", paddingTop: "18px" }}>
              <h3 style={{ margin: "0 0 12px", color: "#0f172a", fontSize: "1.12rem" }}>
                📦 Listed Products ({selectedTechProducts.length})
              </h3>

              {selectedTechProducts.length > 0 ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                    gap: "14px"
                  }}
                >
                  {selectedTechProducts.map((item) => (
                    <div
                      key={item._id}
                      style={{
                        background: "#ffffff",
                        border: "1.5px solid #e2e8f0",
                        borderRadius: "12px",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column"
                      }}
                    >
                      <div style={{ width: "100%", height: "130px", background: "#e2e8f0", overflow: "hidden" }}>
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl.startsWith("data:") ? item.imageUrl : getImageUrl(item.imageUrl)}
                            alt={item.name}
                            style={{ width: "100%", height: "130px", objectFit: "cover", display: "block" }}
                          />
                        ) : (
                          <div style={{ width: "100%", height: "130px", display: "grid", placeItems: "center", color: "#0369a1", fontWeight: 800, background: "#e0f2fe" }}>
                            📦 No Photo
                          </div>
                        )}
                      </div>
                      <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#0369a1" }}>{item.category}</span>
                        <h4 style={{ margin: 0, fontSize: "0.95rem", color: "#0f172a" }}>{item.name}</h4>
                        <strong style={{ color: "#0284c7", fontSize: "1rem" }}>₹{item.price}</strong>
                        {item.description && (
                          <p style={{ margin: "2px 0 6px", fontSize: "0.78rem", color: "#64748b", lineHeight: 1.4 }}>
                            {item.description}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTechnician(null);
                            handleOpenModalWithService(item.name);
                          }}
                          className="service-book-btn"
                          style={{ width: "100%", textAlign: "center", marginTop: "auto", fontSize: "0.8rem", padding: "7px 10px" }}
                        >
                          Inquire →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
                  No products listed by this technician yet.
                </p>
              )}
            </div>

            {selectedTechnician.email && (
              <div style={{ marginTop: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <a href={`mailto:${selectedTechnician.email}`} className="primary-btn" style={{ textDecoration: "none" }}>
                  ✉️ Email Technician
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Partner Products Showcase Section (Fixed Image Sizes) */}
      <section
        id="partner-products"
        style={{
          padding: "56px 24px",
          maxWidth: "1200px",
          margin: "0 auto",
          width: "100%"
        }}
      >
        <div className="section-heading">
          <p className="tagline">GENUINE SPARE PARTS &amp; PACKAGES</p>
          <h2>Products from Our Verified Partners</h2>
          <p>Browse AC spare parts, motors, appliance components, and service packages listed by our partners.</p>
        </div>

        {productsLoading ? (
          <div style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
            Loading partner products...
          </div>
        ) : partnerProducts.length > 0 ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: "20px",
              marginTop: "28px"
            }}
          >
            {partnerProducts.map((item) => (
              <div
                key={item._id}
                style={{
                  background: "#ffffff",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "14px",
                  overflow: "hidden",
                  boxShadow: "0 6px 20px rgba(15, 23, 42, 0.05)",
                  display: "flex",
                  flexDirection: "column",
                  textAlign: "left"
                }}
              >
                {/* Fixed-size Image Container */}
                <div
                  style={{
                    width: "100%",
                    height: "180px",
                    backgroundColor: "#e2e8f0",
                    overflow: "hidden",
                    flexShrink: 0
                  }}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "180px",
                        objectFit: "cover",
                        display: "block"
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "180px",
                        display: "grid",
                        placeItems: "center",
                        backgroundColor: "#e0f2fe",
                        color: "#0369a1",
                        fontSize: "0.9rem",
                        fontWeight: 800
                      }}
                    >
                      📦 No Photo
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div
                  style={{
                    padding: "18px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    flex: 1
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: "inline-block",
                        background: "#e0f2fe",
                        color: "#0369a1",
                        fontSize: "0.75rem",
                        fontWeight: 800,
                        padding: "4px 10px",
                        borderRadius: "999px",
                        marginBottom: "10px"
                      }}
                    >
                      {item.category}
                    </span>

                    <h3 style={{ margin: "0 0 6px", fontSize: "1.1rem", color: "#0f172a", wordBreak: "break-word" }}>
                      {item.name}
                    </h3>

                    <p style={{ margin: "0 0 10px", fontSize: "1.2rem", fontWeight: 900, color: "#0284c7" }}>
                      ₹{item.price}
                    </p>

                    {item.description && (
                      <p style={{ margin: "0 0 12px", fontSize: "0.86rem", color: "#475569", lineHeight: 1.5, wordBreak: "break-word" }}>
                        {item.description}
                      </p>
                    )}

                    {item.partner?.city && (
                      <p style={{ margin: "0 0 12px", fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>
                        📍 {item.partner.city} • {item.partner.fullName || item.partnerUserId}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenModalWithService(item.name)}
                    className="service-book-btn"
                    style={{ width: "100%", textAlign: "center", marginTop: "8px" }}
                  >
                    Inquire / Book Now →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
            No partner products listed yet. Check back soon!
          </div>
        )}
      </section>

      {/* About & Why Choose Us Section */}
      <section className="about" id="about">
        <div className="about-image">
          <div className="technician">👨‍🔧</div>
        </div>

        <div className="about-content">
          <p className="tagline">WHY CHOOSE US</p>
          <h2>Professional Service You Can Trust</h2>
          <p>
            Our certified electricians and appliance technicians deliver safe, long-lasting fixes with clear upfront pricing.
          </p>

          <div className="features">
            <div>
              <span>✓</span>
              <div>
                <strong>Experienced Technicians</strong>
                <p>Specialists in all major appliance brands, heavy motors, and modern home wiring.</p>
              </div>
            </div>

            <div>
              <span>✓</span>
              <div>
                <strong>Transparent Pricing</strong>
                <p>No hidden charges, standard rate cards, and authentic spare parts.</p>
              </div>
            </div>

            <div>
              <span>✓</span>
              <div>
                <strong>Quick Doorstep Service</strong>
                <p>Fast appointment scheduling with same-day emergency visit options.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOGS SECTION ON HOME PAGE (Full Banner Visible, No Text Overlap) */}
      <section className="home-blogs-section">
        <div className="section-heading">
          <p className="tagline">EXPERT TIPS & GUIDES</p>
          <h2>Latest from Our Blog</h2>
          <p>Maintenance advice, electrical safety tips, and energy-saving guides from our repair specialists.</p>
        </div>

        {blogsLoading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
            Loading latest blogs...
          </div>
        ) : latestBlogs.length > 0 ? (
          <div
            className="home-blog-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "24px",
              alignItems: "stretch"
            }}
          >
            {latestBlogs.map((blog) => (
              <article
                key={blog._id}
                className="home-blog-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  borderRadius: "14px",
                  background: "#ffffff",
                  border: "1.5px solid #e2e8f0"
                }}
              >
                {/* Fixed-size Blog Cover Image Container */}
                <div
                  className="home-blog-image-wrap"
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "200px",
                    overflow: "hidden",
                    backgroundColor: "#0f172a",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {blog.imageUrl ? (
                    <img
                      src={getImageUrl ? getImageUrl(blog.imageUrl) : blog.imageUrl}
                      alt={blog.title}
                      className="home-blog-img"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        objectPosition: "center",
                        display: "block"
                      }}
                    />
                  ) : (
                    <div
                      className="home-blog-placeholder"
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "grid",
                        placeItems: "center",
                        backgroundColor: "#e0f2fe",
                        color: "#0369a1",
                        fontWeight: 800
                      }}
                    >
                      ❄️ Appliance Guide
                    </div>
                  )}
                  <span className="home-blog-badge">{blog.category || "AC Repair"}</span>
                </div>

                {/* Blog Content Body (separated cleanly below image) */}
                <div
                  className="home-blog-content"
                  style={{
                    padding: "18px",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    background: "#ffffff",
                    position: "relative",
                    zIndex: 1
                  }}
                >
                  <div className="home-blog-meta">
                    <span>👤 {blog.author || "Expert Tech"}</span>
                    <span>•</span>
                    <span>📅 {new Date(blog.createdAt).toLocaleDateString()}</span>
                  </div>

                  <h3 className="home-blog-title" style={{ wordBreak: "break-word" }}>
                    {blog.title}
                  </h3>

                  <p className="home-blog-excerpt" style={{ wordBreak: "break-word", flex: 1 }}>
                    {blog.excerpt || (blog.content ? blog.content.substring(0, 100) + "..." : "")}
                  </p>

                  <Link
                    to={`/blog/${blog.slug || blog._id}`}
                    className="home-blog-read-btn"
                  >
                    Read Full Article →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "30px", color: "#64748b" }}>
            No published blogs available right now. Check back soon!
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: "32px" }}>
          <Link to="/blog" className="home-blog-view-all">
            View All Articles & Guides →
          </Link>
        </div>
      </section>

      {/* Modal Popup Booking Form */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={handleCloseModal}>✕</button>

            <form className="booking-form modal-form" onSubmit={handleSubmit}>
              <h3>Schedule Doorstep Service</h3>
              <p className="modal-subheading">Fill in your details and our technician will contact you shortly</p>

              {status && <p className="alert">{status}</p>}

              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                required
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleInputChange}
              />

              <label>Mobile Number *</label>
              <input
                type="tel"
                name="mobile"
                required
                pattern="[0-9]{10}"
                placeholder="10-digit mobile number"
                value={formData.mobile}
                onChange={handleInputChange}
              />

              <label>Email Address (Optional)</label>
              <input
                type="email"
                name="email"
                placeholder="example@gmail.com"
                value={formData.email}
                onChange={handleInputChange}
              />

              <label>State *</label>
              <select
                name="state"
                required
                value={formData.state}
                onChange={handleInputChange}
              >
                <option value="">Select State</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <label>City / Location *</label>
              <input
                type="text"
                name="city"
                required
                placeholder="Enter city / area (e.g. Noida, Delhi, Patna)"
                value={formData.city}
                onChange={handleInputChange}
              />

              {/* CLICK-TO-OPEN MULTI-SELECT SERVICE CHECKLIST DROPDOWN */}
              <div ref={serviceDropdownRef} style={{ position: "relative", width: "100%" }}>
                <label style={{ color: "#0284c7", fontWeight: 800, display: "block", marginBottom: "6px" }}>
                  Select Service * (Click to select multiple)
                </label>

                <button
                  type="button"
                  onClick={() => setIsServiceDropdownOpen((prev) => !prev)}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    backgroundColor: "#eff6ff",
                    color: "#0369a1",
                    border: "2px solid #0284c7",
                    fontWeight: 800,
                    fontSize: "0.92rem",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    textAlign: "left",
                    outline: "none",
                    boxShadow: "0 0 0 3px rgba(2, 132, 199, 0.15)"
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {getSelectedServicesText()}
                  </span>
                  <span style={{ fontSize: "0.75rem", marginLeft: "8px" }}>
                    {isServiceDropdownOpen ? "▲" : "▼"}
                  </span>
                </button>

                {isServiceDropdownOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      marginTop: "6px",
                      backgroundColor: "#ffffff",
                      border: "1.5px solid #0284c7",
                      borderRadius: "10px",
                      boxShadow: "0 12px 28px rgba(15, 23, 42, 0.18)",
                      maxHeight: "230px",
                      overflowY: "auto",
                      zIndex: 100,
                      padding: "6px"
                    }}
                  >
                    {BOOKING_SERVICE_OPTIONS.map((option) => {
                      const isChecked = formData.selectedServices.includes(option.value);
                      return (
                        <label
                          key={option.value}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "9px 10px",
                            borderRadius: "7px",
                            cursor: "pointer",
                            margin: 0,
                            backgroundColor: isChecked ? "#eff6ff" : "#ffffff",
                            color: isChecked ? "#0369a1" : "#1e293b",
                            fontWeight: isChecked ? 800 : 600,
                            fontSize: "0.86rem",
                            transition: "background 0.15s ease"
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleServiceToggle(option.value)}
                            style={{
                              width: "16px",
                              height: "16px",
                              accentColor: "#0284c7",
                              cursor: "pointer",
                              flexShrink: 0,
                              margin: 0
                            }}
                          />
                          <span>{option.label}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <label style={{ marginTop: "10px" }}>Preferred Service Date *</label>
              <input
                type="date"
                name="date"
                required
                min={getTodayDate()}
                value={formData.date}
                onChange={handleInputChange}
              />

              <label>Message / Appliance Issue *</label>
              <textarea
                name="message"
                required
                placeholder="Describe the issue (e.g., motor sound, fan capacitor slow, wiring fault, AC cooling)..."
                value={formData.message}
                onChange={handleInputChange}
                rows="3"
              />

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Submitting..." : "Book Service Now"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Official WhatsApp Action Button */}
      <a
        href="https://wa.me/919354397318?text=Hello,%20I%20want%20to%20book%20a%20service"
        className="whatsapp-float-btn"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        style={{
          position: "fixed",
          bottom: "26px",
          right: "26px",
          backgroundColor: "#25D366",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 18px rgba(37, 211, 102, 0.45)",
          zIndex: 9999,
          textDecoration: "none",
          transition: "transform 0.25s ease, box-shadow 0.25s ease",
          cursor: "pointer"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.08)";
          e.currentTarget.style.boxShadow = "0 8px 24px rgba(37, 211, 102, 0.6)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 6px 18px rgba(37, 211, 102, 0.45)";
        }}
      >
        <svg
          viewBox="0 0 32 32"
          width="34"
          height="34"
          fill="#ffffff"
          style={{ display: "block" }}
        >
          <path d="M16 2C8.28 2 2 8.28 2 16c0 2.72.78 5.26 2.14 7.42L2.05 29.5a1 1 0 0 0 1.25 1.24l6.3-1.99A13.9 13.9 0 0 0 16 30c7.72 0 14-6.28 14-14S23.72 2 16 2zm0 25.54a11.53 11.53 0 0 1-5.86-1.61 1 1 0 0 0-.69-.14l-4.5 1.42 1.48-4.32a1 1 0 0 0-.13-.74A11.55 11.55 0 1 1 16 27.54zm6.75-8.49c-.37-.18-2.18-1.07-2.52-1.2-.34-.12-.58-.18-.83.18-.24.37-.95 1.2-1.16 1.45-.22.24-.43.27-.8.09-.37-.18-1.56-.58-2.97-1.84-1.1-1-1.84-2.22-2.06-2.59-.22-.37-.02-.57.16-.75.17-.17.37-.43.55-.65.18-.22.25-.37.37-.62.12-.24.06-.46-.03-.64-.09-.18-.83-2-.1.14-2.74-.3-.72-.61-.62-.83-.63h-.71c-.24 0-.64.09-.98.46-.34.37-1.3 1.27-1.3 3.1 0 1.83 1.33 3.6 1.52 3.84.18.25 2.62 4 6.35 5.61.89.38 1.58.61 2.12.78.89.28 1.7.24 2.34.15.71-.11 2.18-.89 2.49-1.75.31-.86.31-1.6.22-1.75-.09-.16-.34-.25-.71-.43z" />
        </svg>
      </a>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-grid container">
          <div className="footer-col">
            <div className="logo">
              <img src={logo} alt="Chintu AC Cool Care" className="logo-img" />
              <span className="logo-text">Chintu Cool AC Service</span>
            </div>
            <p>Doorstep AC, Refrigerator, Washing Machine, Motor, Fan & Complete Electrical Repair Solutions.</p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/services">Services</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/partners">Technicians</Link>
            <Link to="/partner/signup">Partners</Link>
            <Link to="/blog">Blog</Link>
          </div>

          <div className="footer-col">
            <h4>Get in Touch</h4>
            <a href="tel:+919354397318" className="footer-action-link">📞 Call: +91 93543 97318</a>
            <a href="tel:+918506994651" className="footer-action-link">📞 Call: +91 85069 94651</a>
            <a href="mailto:gaurav25543@gmail.com" className="footer-action-link">✉️ Email: gaurav25543@gmail.com</a>
            <a
              href="https://wa.me/919354397318?text=Hi%20Chintu%20Cool%20AC%20Service,%20I%20want%20to%20book%20a%20service"
              target="_blank"
              rel="noreferrer"
              className="footer-action-link"
            >
              💬 WhatsApp Us
            </a>
          </div>

          <div className="footer-col">
            <h4>Service Areas</h4>
            <p>📍 Delhi</p>
            <p>📍 Noida & Faridabad</p>
            <p>📍 Ghaziabad & Gurugram(Haryana)</p>
            <p>📍 All Over INDIA</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Chintu Cool AC Service. All rights reserved.</p>
          <p>Doorstep AC Installation, Gas Refilling, Fridge Motor, Washing Machine Drum, Fan & House Wiring Fix.</p>
        </div>
      </footer>
    </div>
  );
}