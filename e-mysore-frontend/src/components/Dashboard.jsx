import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const username = localStorage.getItem("emysore_user");
  const userId = localStorage.getItem("emysore_user_id");

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("emysore_token");
      const headers = {
        "Accept": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const res = await fetch("http://localhost:8080/api/complaints", { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const complaintList = data.content || data;

      const filtered = (complaintList || []).filter((c) =>
        userId ? String(c.userId) === String(userId) : true
      );

      const normalized = filtered.map((c) => ({
        ...c,
        status: (c.status || "").toUpperCase().trim().replace(/\s+/g, "_"),
      }));

      setComplaints(Array.isArray(normalized) ? normalized : []);
    } catch (e) {
      console.error("Failed to fetch complaints:", e);
      setError("Failed to load complaints. Please try again.");
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const stats = useMemo(() => {
    const total = complaints.length;
    const open = complaints.filter(c => c.status === "OPEN").length;
    const inProgress = complaints.filter(c => c.status === "IN_PROGRESS").length;
    const resolved = complaints.filter(c => c.status === "RESOLVED").length;
    const escalated = complaints.filter(c => c.escalated).length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, open, inProgress, resolved, escalated, resolutionRate };
  }, [complaints]);

  const recentComplaints = useMemo(() =>
    complaints.slice(0, 5).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [complaints]
  );

  const getStatusColor = (status) => {
    const colors = {
      OPEN: "#f97316",
      IN_PROGRESS: "#0ea5e9",
      RESOLVED: "#22c55e",
      CLOSED: "#a855f7"
    };
    return colors[status] || "#6b7280";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric"
    });
  };

  return (
    <div className="dash-bg">
      <Navbar />
      <div className="dash-container">
        <header className="dash-header">
          <div className="dash-header-content">
            <div>
              <h1>🛡️ My Dashboard</h1>
              <p>
                Track your civic complaints.{" "}
                {username && <span>Welcome back, <strong>{username}</strong>.</span>}
              </p>
            </div>
            <button
              className="dash-new-btn"
              onClick={() => navigate("/complaint")}
            >
              + New Complaint
            </button>
          </div>
        </header>

        {error && (
          <div className="dash-error">
            ⚠️ {error}
            <button onClick={fetchComplaints} className="retry-btn">
              Retry
            </button>
          </div>
        )}

        <section className="dash-summary">
          <div className="dash-metric-card"><div className="metric-icon total">📊</div>
            <div className="metric-content">
              <div className="metric-value">{loading ? "…" : stats.total}</div>
              <div className="metric-label">Total Complaints</div>
            </div>
          </div>

          <div className="dash-metric-card"><div className="metric-icon open">🔔</div>
            <div className="metric-content">
              <div className="metric-value">{loading ? "…" : stats.open}</div>
              <div className="metric-label">Open</div>
            </div>
          </div>

          <div className="dash-metric-card"><div className="metric-icon progress">⏳</div>
            <div className="metric-content">
              <div className="metric-value">{loading ? "…" : stats.inProgress}</div>
              <div className="metric-label">In Progress</div>
            </div>
          </div>

          <div className="dash-metric-card"><div className="metric-icon resolved">✅</div>
            <div className="metric-content">
              <div className="metric-value">{loading ? "…" : stats.resolved}</div>
              <div className="metric-label">Resolved</div>
            </div>
          </div>

          <div className="dash-metric-card"><div className="metric-icon escalated">⚡</div>
            <div className="metric-content">
              <div className="metric-value">{loading ? "…" : stats.escalated}</div>
              <div className="metric-label">Escalated</div>
            </div>
          </div>

          <div className="dash-metric-card"><div className="metric-icon rate">📈</div>
            <div className="metric-content">
              <div className="metric-value">{loading ? "…" : `${stats.resolutionRate}%`}</div>
              <div className="metric-label">Resolution Rate</div>
            </div>
          </div>
        </section>

        <section className="dash-list-section">
          <div className="dash-list-header">
            <div>
              <h2>Recent Complaints</h2>
              <p>Track progress of your latest submissions</p>
            </div>
          </div>

          {loading ? (
            <div className="dash-loading">
              <div className="dash-spinner"></div>
              <p>Loading your complaints...</p>
            </div>
          ) : complaints.length === 0 ? (
            <div className="dash-empty">
              <div className="empty-icon">📭</div>
              <h3>No complaints yet</h3>
              <p>Submit your first complaint to get started</p>
              <button
                className="empty-action-btn"
                onClick={() => navigate("/complaint")}
              >
                + Submit Complaint
              </button>
            </div>
          ) : (
            <div className="dash-list">
              {recentComplaints.map((complaint) => (
                <div key={complaint.id} className="dash-item">
                  <div className="dash-item-header">
                    <h3 className="complaint-title">{complaint.title}</h3>
                    <span
                      className="dash-status-chip"
                      style={{ backgroundColor: getStatusColor(complaint.status) }}
                    >
                      {complaint.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <div className="dash-item-meta">
                    <span className="meta-location">📍 {complaint.location || "Location"}</span>
                    <span className="meta-category">#{complaint.category}</span>
                    <span className="meta-date">📅 {formatDate(complaint.createdAt)}</span>
                  </div>

                  {complaint.escalated && (
                    <div className="escalation-badge">⚡ Escalated Priority</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
