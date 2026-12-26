//SideQuest\E-Mysore\e-mysore-frontend\src\components\Signup.jsx
import React, { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateField = useCallback((name, value) => {
    const newErrors = { ...errors };

    if (name === "username") {
      if (!value.trim()) {
        newErrors.username = "Username is required";
      } else if (value.trim().length < 3) {
        newErrors.username = "Username must be at least 3 characters";
      } else if (!/^[a-zA-Z0-9_]+$/.test(value.trim())) {
        newErrors.username = "Only letters, numbers, and underscores allowed";
      } else {
        delete newErrors.username;
      }
    }

    if (name === "password") {
      if (!value) {
        newErrors.password = "Password is required";
      } else if (value.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(value)) {
        newErrors.password = "Password must contain letters and numbers";
      } else {
        delete newErrors.password;
      }
    }

    if (name === "confirmPassword") {
      if (!value) {
        newErrors.confirmPassword = "Please confirm your password";
      } else if (value !== formData.password) {
        newErrors.confirmPassword = "Passwords do not match";
      } else {
        delete newErrors.confirmPassword;
      }
    }

    setErrors(newErrors);
  }, [errors, formData.password]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear related errors on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
    
    // Real-time validation
    setTimeout(() => validateField(name, value), 300);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) newErrors.username = "Username is required";
    else if (formData.username.trim().length < 3) newErrors.username = "Username must be at least 3 characters";
    
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    
    if (!formData.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (formData.confirmPassword !== formData.password) newErrors.confirmPassword = "Passwords do not match";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          username: formData.username.trim(), 
          password: formData.password 
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Signup failed");

      setSuccessMessage("Account created successfully! Redirecting...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = Object.keys(errors).length === 0 && 
                     formData.username.trim() && 
                     formData.password && 
                     formData.confirmPassword === formData.password;

  return (
    <>
      <div className="signup-container">
        <form className="signup-card" onSubmit={submit}>
          <div className="signup-header">
            <div className="signup-icon">👤</div>
            <h2 className="signup-title">Create Account</h2>
            <p className="signup-subtitle">Join E-Mysore in 30 seconds</p>
          </div>

          {submitError && (
            <div className="signup-error" role="alert">
              ⚠️ {submitError}
            </div>
          )}

          {successMessage && (
            <div className="signup-success" role="alert">
              ✅ {successMessage}
            </div>
          )}

          <div className="input-group">
            <input
              className={`signup-input ${errors.username ? 'error' : ''}`}
              name="username"
              type="text"
              placeholder="Choose username (3+ chars)"
              autoComplete="username"
              value={formData.username}
              onChange={handleInputChange}
              disabled={loading}
            />
            {errors.username && (
              <span className="input-error">{errors.username}</span>
            )}
          </div>

          <div className="input-group">
            <input
              className={`signup-input ${errors.password ? 'error' : ''}`}
              name="password"
              type="password"
              placeholder="Create strong password (6+ chars)"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleInputChange}
              disabled={loading}
            />
            {errors.password && (
              <span className="input-error">{errors.password}</span>
            )}
          </div>

          <div className="input-group">
            <input
              className={`signup-input ${errors.confirmPassword ? 'error' : ''}`}
              name="confirmPassword"
              type="password"
              placeholder="Confirm password"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              disabled={loading}
            />
            {errors.confirmPassword && (
              <span className="input-error">{errors.confirmPassword}</span>
            )}
          </div>

          <button 
            className={`signup-btn ${isFormValid ? 'valid' : ''}`} 
            type="submit" 
            disabled={loading || !isFormValid}
          >
            {loading ? (
              <>
                <span className="spinner-sm"></span>
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>

          <div className="signup-footer">
            <p>
              Already have an account? 
              <Link to="/login" className="signup-link">Sign in</Link>
            </p>
          </div>
        </form>
      </div>
    </>
  );
}
