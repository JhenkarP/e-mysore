import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ComplaintForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Roads",
    location: ""
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isError, setIsError] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setIsError(false);

    // Check authentication
    const userId = localStorage.getItem("emysore_user_id");
    const token = localStorage.getItem("emysore_token");

    console.log("=== Authentication Check ===");
    console.log("UserId:", userId);
    console.log("Token:", token ? "Present" : "Missing");

    if (!token || !userId || userId === "undefined" || userId === "null") {
      setIsError(true);
      setMessage("⚠ Please login before submitting a complaint!");
      setLoading(false);
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    try {
      // Create FormData object
      const data = new FormData();
      data.append("title", formData.title.trim());
      data.append("description", formData.description.trim());
      data.append("location", formData.location.trim());
      data.append("category", formData.category);
      data.append("userId", userId);

      if (image) {
        data.append("image", image);
      }

      console.log("=== Submitting Complaint ===");
      console.log("Title:", formData.title);
      console.log("Description:", formData.description);
      console.log("Location:", formData.location);
      console.log("Category:", formData.category);
      console.log("UserId:", userId);
      console.log("Has Image:", !!image);

      const response = await fetch("http://localhost:8080/api/complaints/with-image", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      console.log("Response Status:", response.status);
      console.log("Response OK:", response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error Response:", errorText);
        throw new Error(errorText || `Server error: ${response.status}`);
      }

      const result = await response.json();
      console.log("Success! Complaint Created:", result);

      // Success - reset form
      setFormData({
        title: "",
        description: "",
        category: "Roads",
        location: ""
      });
      setImage(null);
      setImagePreview(null);

      // Clear file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = "";

      setMessage(`✓ Complaint submitted successfully! ID: ${result.id || "N/A"}`);
      setIsError(false);

      // Redirect to dashboard after 2 seconds
      setTimeout(() => navigate("/dashboard"), 2000);

    } catch (err) {
      console.error("Submission Error:", err);
      setIsError(true);
      setMessage(`✗ ${err.message || "Failed to submit complaint. Please try again."}`);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.title.trim() && 
                      formData.description.trim() && 
                      formData.location.trim();

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%)",
      padding: "40px 20px"
    }}>
      <div style={{
        maxWidth: "780px",
        margin: "0 auto"
      }}>
        <h1 style={{
          textAlign: "center",
          fontSize: "38px",
          fontWeight: "800",
          marginBottom: "6px",
          background: "linear-gradient(135deg,#f8fafc,#e2e8f0)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text"
        }}>
          Register a Complaint
        </h1>
        <p style={{
          textAlign: "center",
          fontSize: "16px",
          color: "#94a3b8",
          marginBottom: "30px"
        }}>
          Help us improve Mysore by reporting issues in your area
        </p>

        {message && (
          <div style={{
            padding: "15px",
            borderRadius: "14px",
            marginBottom: "22px",
            textAlign: "center",
            fontSize: "15px",
            background: isError ? "rgba(239,68,68,.18)" : "rgba(16,185,129,.18)",
            border: isError ? "1px solid rgba(239,68,68,.35)" : "1px solid rgba(16,185,129,.35)",
            color: isError ? "#fecaca" : "#6ee7b7",
            animation: "fadeIn 0.35s ease"
          }}>
            {message}
          </div>
        )}

        <div style={{
          background: "rgba(15,23,42,.95)",
          border: "1px solid rgba(148,163,184,.15)",
          borderRadius: "26px",
          padding: "36px 28px",
          boxShadow: "0 35px 90px rgba(0,0,0,.55)",
          backdropFilter: "blur(30px)"
        }}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "8px",
              display: "block",
              color: "#cbd5e1"
            }}>
              Title *
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Pothole on MG Road"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "14px",
                background: "rgba(30,41,59,.88)",
                border: "2px solid rgba(51,65,85,.55)",
                color: "#f8fafc",
                fontSize: "15px",
                boxSizing: "border-box",
                opacity: loading ? 0.6 : 1
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "8px",
              display: "block",
              color: "#cbd5e1"
            }}>
              Description *
            </label>
            <textarea
              name="description"
              placeholder="Describe the issue in detail..."
              value={formData.description}
              onChange={handleChange}
              required
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "14px",
                background: "rgba(30,41,59,.88)",
                border: "2px solid rgba(51,65,85,.55)",
                color: "#f8fafc",
                fontSize: "15px",
                minHeight: "120px",
                resize: "vertical",
                boxSizing: "border-box",
                fontFamily: "inherit",
                opacity: loading ? 0.6 : 1
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "8px",
              display: "block",
              color: "#cbd5e1"
            }}>
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "14px",
                background: "rgba(30,41,59,.88)",
                border: "2px solid rgba(51,65,85,.55)",
                color: "#f8fafc",
                fontSize: "15px",
                boxSizing: "border-box",
                opacity: loading ? 0.6 : 1
              }}
            >
              <option value="Roads">Roads & Pavements</option>
              <option value="Water">Water Supply</option>
              <option value="Waste">Waste Management</option>
              <option value="Street Light">Street Lighting</option>
              <option value="Drainage">Drainage</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "8px",
              display: "block",
              color: "#cbd5e1"
            }}>
              Location *
            </label>
            <input
              type="text"
              name="location"
              placeholder="e.g. 5th Cross, Jayalakshmipuram, Mysore"
              value={formData.location}
              onChange={handleChange}
              required
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "14px",
                background: "rgba(30,41,59,.88)",
                border: "2px solid rgba(51,65,85,.55)",
                color: "#f8fafc",
                fontSize: "15px",
                boxSizing: "border-box",
                opacity: loading ? 0.6 : 1
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "8px",
              display: "block",
              color: "#cbd5e1"
            }}>
              Upload Image (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={loading}
              style={{
                marginTop: "8px",
                color: "#94a3b8",
                fontSize: "14px",
                opacity: loading ? 0.6 : 1
              }}
            />
            {image && (
              <div style={{ 
                marginTop: "8px", 
                fontSize: "13px", 
                color: "#6ee7b7" 
              }}>
                Selected: {image.name} ({(image.size / 1024).toFixed(2)} KB)
              </div>
            )}
          </div>

          {imagePreview && (
            <div style={{ marginBottom: "20px" }}>
              <img
                src={imagePreview}
                alt="Preview"
                style={{
                  width: "100%",
                  borderRadius: "14px",
                  border: "2px solid rgba(16,185,129,.35)",
                  maxHeight: "240px",
                  objectFit: "cover",
                  boxShadow: "0 12px 26px rgba(16,185,129,.35)"
                }}
              />
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || !isFormValid}
            style={{
              width: "100%",
              padding: "18px",
              borderRadius: "16px",
              fontSize: "17px",
              fontWeight: "700",
              background: loading || !isFormValid
                ? "rgba(16,185,129,.4)" 
                : "linear-gradient(135deg,#10b981,#059669)",
              border: "none",
              color: "white",
              cursor: loading || !isFormValid 
                ? "not-allowed" 
                : "pointer",
              marginTop: "10px",
              transition: "all 0.3s ease"
            }}
          >
            {loading ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                <span style={{
                  display: "inline-block",
                  width: "20px",
                  height: "20px",
                  border: "3px solid rgba(255,255,255,.30)",
                  borderTopColor: "#fff",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite"
                }} />
                Submitting...
              </div>
            ) : (
              "Submit Complaint"
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}