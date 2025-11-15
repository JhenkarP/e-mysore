import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./AdminComplaints.css";

export default function AdminComplaints() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchComplaintDetails();
  }, [id]);

  const fetchComplaintDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("emysore_token");

      const res = await fetch(`http://localhost:8080/api/complaints/${id}`, {
        headers: {
          Accept: "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!res.ok)
        throw new Error(`Failed to fetch complaint: HTTP ${res.status}`);

      const data = await res.json();
      setComplaint(data);
      setSelectedStatus(data.status);
      setError(null);
    } catch (e) {
      console.error("Error fetching complaint:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // ⭐ NEW: toggle escalated state
  const handleToggleEscalation = async () => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem("emysore_token");

      const res = await fetch(
        `http://localhost:8080/api/complaints/${id}/toggle-escalation`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("Failed to toggle escalation");

      const updated = await res.json();
      setComplaint(updated);
      alert(
        updated.escalated
          ? "✓ Complaint escalated to higher authorities"
          : "✓ Escalation removed (now showing lower authority)"
      );
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!complaint) return;

    try {
      setActionLoading(true);
      const token = localStorage.getItem("emysore_token");

      const res = await fetch(
        `http://localhost:8080/api/complaints/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: selectedStatus,
            remarks: remarks,
          }),
        }
      );

      if (!res.ok) throw new Error("Failed to update status");

      const updated = await res.json();
      setComplaint(updated);
      setRemarks("");
      alert("✓ Status updated successfully");
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
      case "OPEN":
        return "#FF9500";
      case "IN_PROGRESS":
        return "#0A84FF";
      case "RESOLVED":
        return "#34C759";
      case "CLOSED":
        return "#8E44AD";
      default:
        return "#8E8E93";
    }
  };

  const getCategoryBg = (category) => {
    const colors = {
      Infrastructure: "#007AFF",
      Water: "#5AC8FA",
      Roads: "#FFA500",
      Lighting: "#FFD700",
      Sanitation: "#50C878",
      Safety: "#FF6B6B",
      Other: "#A9A9A9",
    };
    return colors[category] || "#A9A9A9";
  };

  if (loading) {
    return (
      <div className="admin-detail-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading complaint details...</p>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="admin-detail-container">
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="back-btn"
        >
          ← Back
        </button>
        <div className="error-box">
          <p>❌ {error || "Complaint not found"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-detail-container">
      <div className="detail-header">
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="back-btn"
        >
          ← Back to Dashboard
        </button>
        <h1>Complaint Details</h1>
        <p className="complaint-id">ID: #{complaint.id}</p>
      </div>

      <div className="detail-content">
        {/* LEFT PANEL */}
        <div className="detail-left-panel">
          <section className="detail-section">
            <h2 className="section-title">Complaint Information</h2>

            <div className="info-group">
              <label>Title</label>
              <div className="info-value large-text">{complaint.title}</div>
            </div>

            <div className="info-row">
              <div className="info-group">
                <label>Category</label>
                <div
                  className="info-value badge"
                  style={{ backgroundColor: getCategoryBg(complaint.category) }}
                >
                  {complaint.category}
                </div>
              </div>

              <div className="info-group">
                <label>Location</label>
                <div className="info-value">📍 {complaint.location}</div>
              </div>
            </div>

            <div className="info-group">
              <label>Description</label>
              <div className="info-value description-box">
                {complaint.description}
              </div>
            </div>

            {complaint.imageUrl && (
              <div className="info-group">
                <label>Attached Image</label>
                <img
                  src={complaint.imageUrl}
                  alt="complaint"
                  className="complaint-image"
                />
              </div>
            )}

            <div className="info-row">
              <div className="info-group">
                <label>Created</label>
                <div className="info-value">
                  📅 {new Date(complaint.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="info-group">
                <label>Updated</label>
                <div className="info-value">
                  {new Date(complaint.updatedAt).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="info-group">
              <label>Submitted by</label>
              <div className="info-value">👤 User #{complaint.userId}</div>
            </div>
          </section>

          {/* AI ANALYSIS */}
          <section className="detail-section">
            <h2 className="section-title">AI Analysis</h2>

            {complaint.sentiment && (
              <div className="info-group">
                <label>Sentiment</label>
                <div className="info-value">{complaint.sentiment}</div>
              </div>
            )}

            {complaint.confidenceScore !== null && (
              <div className="info-group">
                <label>Confidence Score</label>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${(complaint.confidenceScore || 0) * 100}%`,
                    }}
                  ></div>
                </div>
                <span className="confidence-text">
                  {(complaint.confidenceScore * 100).toFixed(0)}%
                </span>
              </div>
            )}

            {complaint.remarks && (
              <div className="info-group">
                <label>Admin Remarks</label>
                <div className="info-value remarks-box">
                  {complaint.remarks}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT PANEL */}
        <div className="detail-right-panel">
          {/* STATUS */}
          <section className="action-section">
            <h3 className="section-title">Status Management</h3>

            <div className="current-status">
              <label>Current Status</label>
              <div
                className="status-badge large"
                style={{ backgroundColor: getStatusColor(complaint.status) }}
              >
                {complaint.status}
              </div>
            </div>

            <div className="form-group">
              <label>Update Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="status-select"
              >
                <option value="PENDING">Pending</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            <div className="form-group">
              <label>Add Remarks</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add notes..."
                className="remarks-input"
                rows="4"
              />
            </div>

            <button
              onClick={handleStatusUpdate}
              disabled={actionLoading}
              className="btn btn-primary"
            >
              {actionLoading ? "Updating..." : "Update Status"}
            </button>
          </section>

          {/* ESCALATION TOGGLE */}
          <section className="action-section">
            <h3 className="section-title">Escalation</h3>

            <div className="escalation-status">
              <div
                className={`escalation-indicator ${
                  complaint.escalated ? "escalated" : ""
                }`}
              >
                <span className="status-dot"></span>
                <span>
                  {complaint.escalated
                    ? "⚠️ Escalated to Higher Authority"
                    : "Normal Priority (Lower Authority)"}
                </span>
              </div>
            </div>

            <button
              onClick={handleToggleEscalation}
              disabled={actionLoading}
              className="btn btn-danger"
            >
              {complaint.escalated ? "⬇ De-escalate" : "⚡ Escalate"}
            </button>
          </section>

          {/* METADATA + AUTHORITY PATH */}
          <section className="action-section">
            <h3 className="section-title">Authority</h3>

            {complaint.authorityPath && (
              <div
                className="metadata-item"
                style={{ whiteSpace: "pre-line", textAlign: "left" }}
              >
                <label>
                  {complaint.escalated ? "Higher Authority" : "Lower Authority"}
                </label>
                <div className="metadata-value">{complaint.authorityPath}</div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
