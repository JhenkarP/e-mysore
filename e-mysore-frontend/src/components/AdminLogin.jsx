// src/components/AdminLogin.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

export default function AdminLogin() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  // Redirect if already logged in as admin
  useEffect(() => {
    const role = localStorage.getItem("emysore_role");
    if (role?.toUpperCase() === "ADMIN") {
      navigate("/admin/dashboard");
    }
  }, [navigate]);

  const validateField = useCallback((name, value) => {
    setErrors((prev) => {
      const newErrors = { ...prev };

      if (name === "username") {
        if (!value.trim()) {
          newErrors.username = "Admin username required";
        } else if (value.trim().length < 3) {
          newErrors.username = "Username must be 3+ characters";
        } else {
          delete newErrors.username;
        }
      }

      if (name === "password") {
        if (!value) {
          newErrors.password = "Admin password required";
        } else if (value.length < 6) {
          newErrors.password = "Password must be 6+ characters";
        } else {
          delete newErrors.password;
        }
      }

      return newErrors;
    });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear submit error when user starts typing
    if (submitError) setSubmitError(null);
    
    validateField(name, value);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = "Admin username required";
    } else if (formData.username.trim().length < 3) {
      newErrors.username = "Username must be 3+ characters";
    }
    
    if (!formData.password) {
      newErrors.password = "Admin password required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be 6+ characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    
    console.log("Submit clicked"); // Debug log
    
    if (!validateForm()) {
      console.log("Form validation failed");
      return;
    }

    setLoading(true);
    setSubmitError(null);
    setSuccessMsg(null);

    try {
      console.log("Sending request..."); // Debug log
      
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username.trim(),
          password: formData.password,
        }),
      });

      const data = await res.json().catch(() => null);
      
      console.log("Response:", res.status, data); // Debug log

      if (!res.ok || !data) {
        throw new Error(data?.error || data?.message || "Authentication failed");
      }

      if (data.role?.toUpperCase() !== "ADMIN") {
        throw new Error("Access denied: Admin privileges required!");
      }

      // Store credentials
      localStorage.setItem("emysore_token", data.token);
      localStorage.setItem("emysore_user", data.username);
      localStorage.setItem("emysore_role", data.role.toUpperCase());
      localStorage.setItem("emysore_user_id", String(data.userId));


      setSuccessMsg("Login successful! Redirecting…");
      
      setTimeout(() => {
        navigate("/admin/dashboard", { replace: true });
      }, 700);

    } catch (err) {
      console.error("Login error:", err);
      setSubmitError(err.message || "Login failed!");
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    formData.username.trim().length >= 3 &&
    formData.password.length >= 6 &&
    Object.keys(errors).length === 0;

  return (
    <>
      <div className="auth-container admin-theme">
        <form className="auth-card admin-card" onSubmit={submit}>
          <div className="auth-header">
            <div className="admin-shield">🛡️</div>
            <h2 className="admin-title">Admin Portal</h2>
            <p className="subtitle">Mysore Smart City Control Panel</p>
          </div>

          {submitError && (
            <div className="auth-error" role="alert">
              ⚠️ {submitError}
            </div>
          )}
          
          {successMsg && (
            <div className="auth-success" role="alert">
              ✅ {successMsg}
            </div>
          )}

          <div className="input-group">
            <input
              className={`auth-input ${errors.username ? "error" : ""}`}
              name="username"
              type="text"
              placeholder="Admin username"
              autoComplete="username"
              value={formData.username}
              onChange={handleInputChange}
              disabled={loading}
            />
            {errors.username && (
              <span className="input-error">{errors.username}</span>
            )}
          </div>

          <div className="input-group password-wrapper">
            <input
              className={`auth-input ${errors.password ? "error" : ""}`}
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Admin password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={loading}
            />
            <button
              type="button"
              className="password-toggle"
              disabled={loading}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "🙈" : "👁"}
            </button>
            {errors.password && (
              <span className="input-error">{errors.password}</span>
            )}
          </div>

          <button
            className={`auth-btn admin-btn ${isFormValid ? "valid" : ""}`}
            type="submit"
            disabled={loading || !isFormValid}
          >
            {loading ? (
              <>
                <span className="spinner-sm"></span>
                Verifying…
              </>
            ) : (
              "Access Admin Panel"
            )}
          </button>

          <p className="auth-switch">
            Regular user?
            <Link to="/login" className="auth-link">Citizen Login</Link>
          </p>
        </form>
      </div>
    </>
  );
}