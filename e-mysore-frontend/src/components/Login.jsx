import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user types
    if (error) setError(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    console.log("=== Login Attempt ===");
    console.log("Username:", formData.username);

    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      console.log("Response Status:", res.status);

      const data = await res.json();
      console.log("Response Data:", data);

      // Check for error in response
      if (!res.ok || data.error) {
        throw new Error(data.error || "Login failed");
      }

      // Validate we got all required data
      if (!data.userId || !data.username || !data.role || !data.token) 
      {
        console.error("Missing fields in response:", data);
        throw new Error("Invalid response from server");
      }

      console.log("=== Storing in localStorage ===");
      console.log("ID:", data.id);
      console.log("Username:", data.username);
      console.log("Role:", data.role);
      console.log("Token:", data.token);

      // Store ALL required fields
      localStorage.setItem("emysore_token", data.token);
      localStorage.setItem("emysore_user_id", String(data.userId));
      localStorage.setItem("emysore_user", data.username);
      localStorage.setItem("emysore_role", data.role);

      // Verify storage
      console.log("=== Verification ===");
      console.log("Stored user_id:", localStorage.getItem("emysore_user_id"));
      console.log("Stored user:", localStorage.getItem("emysore_user"));
      console.log("Stored role:", localStorage.getItem("emysore_role"));

      setSuccess("Login successful! Redirecting...");

      setTimeout(() => {
        if (data.role === "ADMIN") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      }, 1000);

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed. Please try again.");
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div style={{
        maxWidth: "420px",
        width: "100%",
        background: "rgba(15,23,42,.95)",
        border: "1px solid rgba(148,163,184,.15)",
        borderRadius: "24px",
        padding: "40px 32px",
        boxShadow: "0 35px 90px rgba(0,0,0,.55)"
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{
            width: "60px",
            height: "60px",
            background: "linear-gradient(135deg,#10b981,#059669)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            fontSize: "28px"
          }}>
            🔐
          </div>
          <h2 style={{
            fontSize: "28px",
            fontWeight: "800",
            color: "#f8fafc",
            margin: "0 0 8px"
          }}>
            Welcome Back
          </h2>
          <p style={{
            fontSize: "14px",
            color: "#94a3b8",
            margin: 0
          }}>
            Sign in to your E-Mysore account
          </p>
        </div>

        {error && (
          <div style={{
            padding: "12px 16px",
            borderRadius: "12px",
            marginBottom: "20px",
            background: "rgba(239,68,68,.18)",
            border: "1px solid rgba(239,68,68,.35)",
            color: "#fecaca",
            fontSize: "14px",
            textAlign: "center"
          }}>
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div style={{
            padding: "12px 16px",
            borderRadius: "12px",
            marginBottom: "20px",
            background: "rgba(16,185,129,.18)",
            border: "1px solid rgba(16,185,129,.35)",
            color: "#6ee7b7",
            fontSize: "14px",
            textAlign: "center"
          }}>
            ✓ {success}
          </div>
        )}

        <div style={{ marginBottom: "20px" }}>
          <label style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#cbd5e1",
            display: "block",
            marginBottom: "8px"
          }}>
            Username
          </label>
          <input
            name="username"
            type="text"
            placeholder="Enter your username"
            value={formData.username}
            onChange={handleInputChange}
            disabled={loading}
            required
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: "12px",
              background: "rgba(30,41,59,.88)",
              border: "2px solid rgba(51,65,85,.55)",
              color: "#f8fafc",
              fontSize: "15px",
              boxSizing: "border-box",
              opacity: loading ? 0.6 : 1
            }}
          />
        </div>

        <div style={{ marginBottom: "24px" }}>
          <label style={{
            fontSize: "14px",
            fontWeight: "600",
            color: "#cbd5e1",
            display: "block",
            marginBottom: "8px"
          }}>
            Password
          </label>
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleInputChange}
            disabled={loading}
            required
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: "12px",
              background: "rgba(30,41,59,.88)",
              border: "2px solid rgba(51,65,85,.55)",
              color: "#f8fafc",
              fontSize: "15px",
              boxSizing: "border-box",
              opacity: loading ? 0.6 : 1
            }}
          />
        </div>

        <button
          onClick={submit}
          disabled={loading || !formData.username || !formData.password}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: "700",
            background: loading || !formData.username || !formData.password
              ? "rgba(16,185,129,.4)"
              : "linear-gradient(135deg,#10b981,#059669)",
            border: "none",
            color: "white",
            cursor: loading || !formData.username || !formData.password ? "not-allowed" : "pointer",
            marginBottom: "16px",
            transition: "all 0.3s ease"
          }}
        >
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              <span style={{
                display: "inline-block",
                width: "16px",
                height: "16px",
                border: "2px solid rgba(255,255,255,.30)",
                borderTopColor: "#fff",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite"
              }} />
              Signing in...
            </div>
          ) : (
            "Sign In"
          )}
        </button>

        <div style={{
          textAlign: "center",
          fontSize: "14px",
          color: "#94a3b8"
        }}>
          Don't have an account?{" "}
          <a
            href="/signup"
            style={{
              color: "#10b981",
              textDecoration: "none",
              fontWeight: "600"
            }}
          >
            Sign up
          </a>
        </div>

        <div style={{
          marginTop: "16px",
          textAlign: "center",
          fontSize: "13px",
          color: "#64748b"
        }}>
          Admin?{" "}
          <a
            href="/admin/login"
            style={{
              color: "#0ea5e9",
              textDecoration: "none",
              fontWeight: "600"
            }}
          >
            Admin Login
          </a>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}