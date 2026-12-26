import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./AdminComplaints.css";

export default function AdminComplaints() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const statusOptions = [
    "OPEN",
    "IN_PROGRESS",
    "RESOLVED",
    "CLOSED"
  ];

  const fetchComplaint = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("emysore_token");
      const headers = {
        "Accept": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const res = await fetch(`http://localhost:8080/api/complaints/${id}`, { headers });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      const data = await res.json();
      setComplaint(data);
      setSelectedStatus(data.status || "OPEN");

    } catch (e) {
      console.error("Error fetching complaint:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  const handleToggleEscalation = async () => {
    if (!complaint) return;
    try {
      setActionLoading(true);
      const token = localStorage.getItem("emysore_token");
      const headers = token ? { "Authorization": `Bearer ${token}` } : {};

      const res = await fetch(`http://localhost:8080/api/complaints/${id}/toggle-escalation`, {
        method: "PATCH",
        headers
      });

      if (!res.ok) throw new Error("Failed to toggle escalation");

      const updated = await res.json();
      setComplaint(updated);
    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!complaint || !selectedStatus) return;
    try {
      setActionLoading(true);
      const token = localStorage.getItem("emysore_token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const res = await fetch(`http://localhost:8080/api/complaints/${id}/status`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: selectedStatus, remarks })
      });

      if (!res.ok) throw new Error("Failed to update status");

      const updated = await res.json();
      setComplaint(updated);
      setRemarks("");
      setSelectedStatus(updated.status);

    } catch (e) {
      alert(`Error: ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      OPEN: "#f97316",
      PENDING: "#f97316",
      IN_PROGRESS: "#0ea5e9",
      RESOLVED: "#22c55e",
      CLOSED: "#8b5cf6"
    };
    return colors[status] || "#6b7280";
  };

  const getSentimentEmoji = (sentiment) => {
    const sentiments = {
      POSITIVE: "😊",
      NEUTRAL: "😐",
      NEGATIVE: "😟",
      ANGRY: "😠",
      FRUSTRATED: "😤",
      URGENT: "🚨"
    };
    return sentiments[sentiment?.toUpperCase()] || "🤔";
  };

  const getSentimentColor = (sentiment) => {
    const colors = {
      POSITIVE: "#22c55e",
      NEUTRAL: "#94a3b8",
      NEGATIVE: "#f97316",
      ANGRY: "#ef4444",
      FRUSTRATED: "#f59e0b",
      URGENT: "#dc2626"
    };
    return colors[sentiment?.toUpperCase()] || "#6b7280";
  };

  const parseAuthorityPath = (path) => {
    if (!path) return [];
    return path.split("->").map(dept => dept.trim());
  };

  if (loading) {
    return (
      <div className="admin-detail-bg">
        <div className="admin-detail-inner">
          <div className="detail-loading">
            <div className="spinner-lg"></div>
            <p>Loading complaint details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="admin-detail-bg">
        <div className="admin-detail-inner">
          <button className="detail-back" onClick={() => navigate("/admin/dashboard")}>
            ← Back to dashboard
          </button>
          <div className="detail-error">
            ❌ {error || "Complaint not found"}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-detail-bg">
      <div className="admin-detail-inner">
        <button className="detail-back" onClick={() => navigate("/admin/dashboard")}>
          ← Back to dashboard
        </button>

        <header className="detail-header">
          <h1>Complaint #{complaint.id}</h1>
          <p>{complaint.title}</p>
        </header>

        <div className="detail-grid">
          
          {/* 👈 Left Card - Full Complaint Information */}
          <section className="detail-card">
            <h2>Complaint Information</h2>

            <div className="detail-group">
              <span className="detail-label">Category</span>
              <span className="detail-value">{complaint.category}</span>
            </div>

            <div className="detail-group">
              <span className="detail-label">Urgency</span>
              <span className="detail-value">{complaint.urgency}</span>
            </div>

            <div className="detail-group">
              <span className="detail-label">Assigned Department</span>
              <span className="detail-value">{complaint.assignedDept || "Not assigned"}</span>
            </div>

            <div className="detail-group">
              <span className="detail-label">Location</span>
              <span className="detail-value">{complaint.location}</span>
            </div>

            <div className="detail-group">
              <span className="detail-label">Description</span>
              <p className="detail-desc">{complaint.description}</p>
            </div>

            {complaint.imageUrl && (
              <div className="detail-group">
                <span className="detail-label">Image</span>
                <img src={complaint.imageUrl} alt="Complaint" className="detail-image" />
              </div>
            )}

            <div className="detail-group-row">
              <div className="detail-group">
                <span className="detail-label">Created</span>
                <span className="detail-value">
                  {complaint.createdAt && new Date(complaint.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="detail-group">
                <span className="detail-label">Updated</span>
                <span className="detail-value">
                  {complaint.updatedAt && new Date(complaint.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="detail-group">
              <span className="detail-label">Deadline</span>
              <span className="detail-value">
                {complaint.deadline ? new Date(complaint.deadline).toLocaleString() : "No deadline set"}
              </span>
            </div>

            <div className="detail-group">
              <span className="detail-label">User</span>
              <span className="detail-value">User #{complaint.userId}</span>
            </div>

            {complaint.autoResponse && (
              <div className="detail-group">
                <span className="detail-label">AI Auto Response</span>
                <p className="detail-desc">{complaint.autoResponse}</p>
              </div>
            )}
          </section>

          {/* 👉 Right Card - Admin Actions */}
          <section className="detail-card">
            <h2>Admin Actions</h2>

            <div className="detail-group">
              <span className="detail-label">Current Status</span>
              <span className="detail-status" 
                style={{ backgroundColor: getStatusColor(complaint.status) }}>
                {complaint.status?.toUpperCase().replace(/_/g, " ")}
              </span>
            </div>

            <div className="detail-group">
              <span className="detail-label">Update Status</span>
              <select
                className="detail-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {statusOptions.map(s => (
                  <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                ))}
              </select>
            </div>

            <div className="detail-group">
              <span className="detail-label">Admin Remarks</span>
              <textarea 
                className="detail-textarea"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add admin notes about actions taken..."
                disabled={actionLoading}
              ></textarea>
            </div>

            <button
              className="detail-action-btn primary"
              onClick={handleStatusUpdate}
              disabled={actionLoading || selectedStatus === complaint.status}
            >
              {actionLoading ? (
                <>
                  <span className="spinner-sm"></span>
                  Updating...
                </>
              ) : "Update Status"}
            </button>

            <div className="detail-group">
              <span className="detail-label">Escalation Status</span>
              <span className="detail-value escalated-status">
                {complaint.escalated ? "⚡ ESCALATED" : "Not escalated"}
              </span>
            </div>

            <button
              className="detail-action-btn secondary"
              onClick={handleToggleEscalation}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <>
                  <span className="spinner-sm"></span>
                  Processing...
                </>
              ) : complaint.escalated ? "Remove Escalation" : "Escalate Complaint"}
            </button>
          </section>

          {/* 🔥 Extra Card - AI Insights */}
          <section className="detail-card">
            <h2>🤖 AI Insights & Priority</h2>

            {/* Authority Path Visualization */}
            {complaint.authorityPath && (
              <div className="detail-group">
                <span className="detail-label">📍 Complaint Registration Path</span>
                <div className="authority-path-container">
                  <div className="authority-path-flow">
                    {parseAuthorityPath(complaint.authorityPath).map((dept, idx, arr) => (
                      <React.Fragment key={idx}>
                        <div className={`path-node ${idx === arr.length - 1 ? 'active' : ''}`}>
                          {dept}
                        </div>
                        {idx < arr.length - 1 && (
                          <span className="path-arrow">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Sentiment Display with Emoji */}
            {complaint.sentiment && (
              <div className="detail-group">
                <div className="sentiment-display">
                  <div className="sentiment-emoji">
                    {getSentimentEmoji(complaint.sentiment)}
                  </div>
                  <div className="sentiment-text">
                    <span className="detail-label">Detected Sentiment</span>
                    <span 
                      className="sentiment-value"
                      style={{ color: getSentimentColor(complaint.sentiment) }}
                    >
                      {complaint.sentiment}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Confidence Meter */}
            {complaint.confidenceScore != null && (
              <div className="detail-group">
                <div className="confidence-meter-container">
                  <div className="confidence-header">
                    <span className="detail-label">AI Confidence Level</span>
                    <span className="confidence-percentage">
                      {(complaint.confidenceScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="confidence-bar-wrapper">
                    <div 
                      className="confidence-bar"
                      style={{ width: `${complaint.confidenceScore * 100}%` }}
                    ></div>
                  </div>
                  <div className="confidence-markers">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                    <span>75%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Priority Score with Badge */}
            <div className="detail-group">
              <span className="detail-label">Priority Score</span>
              <div style={{ textAlign: 'center', margin: '12px 0' }}>
                <span className="priority-badge">
                  🎯 {complaint.priorityScore != null ? complaint.priorityScore.toFixed(2) : "—"}
                </span>
              </div>
            </div>

            {/* Escalation Recommendation */}
            {complaint.shouldEscalate && (
              <div className="escalation-recommendation">
                <div className="escalation-icon">⚠️</div>
                <div className="escalation-text">
                  <strong>Escalation Recommended</strong>
                  <br />
                  This complaint requires immediate attention from higher authorities.
                </div>
              </div>
            )}

            {!complaint.shouldEscalate && (
              <div className="detail-group">
                <span className="detail-label">Escalation Status</span>
                <span className="detail-value" style={{ color: '#22c55e' }}>
                  ✅ No escalation required
                </span>
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}