import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Memoize user data to prevent unnecessary re-reads
  const username = useMemo(() => localStorage.getItem("emysore_user"), [location.pathname]);
  const role = useMemo(() => localStorage.getItem("emysore_role"), [location.pathname]);

  const logout = () => {
    localStorage.clear();
    setIsOpen(false);
    navigate("/login");
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  return (
    <header className="nav-wrapper">
      <nav className={`nav-container ${scrolled ? "scrolled" : ""}`}>
        
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <span className="logo-icon">📱</span>
          E-Mysore
        </Link>

        {/* Desktop Links */}
        <div className="nav-links">
          <Link to="/">Home</Link>

          {username && <Link to="/complaint">New Complaint</Link>}
          {username && <Link to="/dashboard">Dashboard</Link>}
          {role === "ADMIN" && <Link to="/admin/dashboard">Admin Panel</Link>}
        </div>

        {/* Desktop Auth */}
        <div className="nav-auth">
          {username ? (
            <>
              <span className="nav-user">Hi, {username}</span>
              <button className="nav-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="nav-btn">
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Menu"
        >
          <span className={`hamburger-line ${isOpen ? "active" : ""}`} />
          <span className={`hamburger-line ${isOpen ? "active" : ""}`} />
          <span className={`hamburger-line ${isOpen ? "active" : ""}`} />
        </button>
      </nav>

      {/* Mobile Slide Menu */}
      <div className={`mobile-menu ${isOpen ? "open" : ""}`}>
        <Link to="/" className="mobile-link" onClick={() => setIsOpen(false)}>
          Home
        </Link>

        {username && (
          <Link to="/complaint" className="mobile-link" onClick={() => setIsOpen(false)}>
            New Complaint
          </Link>
        )}

        {username && (
          <Link to="/dashboard" className="mobile-link" onClick={() => setIsOpen(false)}>
            Dashboard
          </Link>
        )}

        {role === "ADMIN" && (
          <Link to="/admin/dashboard" className="mobile-link" onClick={() => setIsOpen(false)}>
            Admin Panel
          </Link>
        )}

        {username ? (
          <>
            <span className="mobile-user">Hi, {username}</span>
            <button className="mobile-logout" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="mobile-link" onClick={() => setIsOpen(false)}>
            Login
          </Link>
        )}
      </div>
    </header>
  );
}