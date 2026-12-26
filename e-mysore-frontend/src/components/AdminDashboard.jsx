import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("emysore_token");
      const headers = { 
        "Accept": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` })
      };

      const res = await fetch("http://localhost:8080/api/complaints?size=100", { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const list = data.content || data;

      const normalized = (Array.isArray(list) ? list : []).map((c) => ({
        ...c,
        status: (c.status || "").toUpperCase().trim().replace(/\s+/g, "_"),
      }));

      setComplaints(normalized);
    } catch (e) {
      console.error("Failed to fetch complaints:", e);
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // Memoized stats
  const stats = useMemo(() => {
    const total = complaints.length;
    const statusStats = {
      OPEN: complaints.filter(c => c.status === "OPEN").length,
      IN_PROGRESS: complaints.filter(c => c.status === "IN_PROGRESS").length,
      RESOLVED: complaints.filter(c => c.status === "RESOLVED").length,
    };
    const escalatedCount = complaints.filter(c => c.escalated).length;
    const resolutionRate = total > 0 ? Math.round((statusStats.RESOLVED / total) * 100) : 0;

    const categoryStats = complaints.reduce((acc, c) => {
      const cat = c.category || "Other";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    return { total, statusStats, escalatedCount, resolutionRate, categoryStats };
  }, [complaints]);

  const categories = useMemo(() => 
    Object.keys(stats.categoryStats)
      .sort((a, b) => stats.categoryStats[b] - stats.categoryStats[a])
      .slice(0, 8),
    [stats.categoryStats]
  );

  const filteredComplaints = useMemo(() => {
    if (selectedCategory) {
      return complaints.filter(c => (c.category || "Other") === selectedCategory).slice(0, 20);
    }
    return complaints.slice(0, 20);
  }, [complaints, selectedCategory]);

  const handleLogout = () => {
    localStorage.removeItem("emysore_token");
    localStorage.removeItem("emysore_user");
    localStorage.removeItem("emysore_role");
    navigate("/admin/login");
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      OPEN: "#f97316",
      IN_PROGRESS: "#0ea5e9",
      RESOLVED: "#22c55e",
      CLOSED: "#e11d48"
    };
    return colors[status] || "#6b7280";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", { 
      month: "short", day: "numeric", year: "numeric" 
    });
  };

  if (loading) {
    return (
      <div className="admin-bg">
        <div className="admin-loading">
          <div className="spinner-xl"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-bg">
      <header className="admin-header">
        <div>
          <h1>🛡️ Admin Dashboard</h1>
          <p>Mysore Smart City - Complaint Management System</p>
        </div>
        <button className="admin-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="admin-main">
        <section className="admin-metrics">
          <div className="admin-metric">
            <div className="metric-icon">📊</div>
            <div className="metric-content">
              <div className="metric-value">{stats.total}</div>
              <div className="metric-label">Total Complaints</div>
            </div>
          </div>

          <div className="admin-metric">
            <div className="metric-icon">🔔</div>
            <div className="metric-content">
              <div className="metric-value">{stats.statusStats.OPEN}</div>
              <div className="metric-label">Open</div>
            </div>
          </div>

          <div className="admin-metric">
            <div className="metric-icon">⏳</div>
            <div className="metric-content">
              <div className="metric-value">{stats.statusStats.IN_PROGRESS}</div>
              <div className="metric-label">In Progress</div>
            </div>
          </div>

          <div className="admin-metric">
            <div className="metric-icon">✅</div>
            <div className="metric-content">
              <div className="metric-value">{stats.statusStats.RESOLVED}</div>
              <div className="metric-label">Resolved</div>
            </div>
          </div>

          <div className="admin-metric">
            <div className="metric-icon">⚡</div>
            <div className="metric-content">
              <div className="metric-value">{stats.escalatedCount}</div>
              <div className="metric-label">Escalated</div>
            </div>
          </div>

          <div className="admin-metric">
            <div className="metric-icon">📈</div>
            <div className="metric-content">
              <div className="metric-value">{stats.resolutionRate}%</div>
              <div className="metric-label">Resolution Rate</div>
            </div>
          </div>
        </section>

        <section className="admin-categories">
          <h2>Complaints by Category</h2>
          {stats.total === 0 ? (
            <p className="admin-muted">No complaints yet.</p>
          ) : (
            <div className="category-grid">
              {categories.map((cat) => (
                <button key={cat} 
                  className={`category-pill ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}>
                  <span className="cat-name">{cat}</span>
                  <span className="cat-count">{stats.categoryStats[cat]}</span>
                  <div className="cat-bar">
                    <div className="cat-bar-fill" 
                      style={{ width: `${(stats.categoryStats[cat] / stats.total) * 100}%` }} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="admin-table-section">
          <h2>{selectedCategory ? `${selectedCategory} Complaints` : "Recent Complaints"}</h2>
          {filteredComplaints.length === 0 ? (
            <div className="admin-table-empty">
              <p>{selectedCategory ? `No ${selectedCategory} complaints found.` : "No complaints to display."}</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th><th>Title</th><th>Category</th><th>Location</th><th>Status</th><th>Created</th><th>Escalated</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((c) => (
                    <tr key={c.id} className="admin-row" onClick={() => navigate(`/admin/complaints/${c.id}`)}>
                      <td>#{c.id}</td>
                      <td>{c.title}</td>
                      <td>{c.category || "Other"}</td>
                      <td>{c.location || "—"}</td>
                      <td>
                        <span className="status-chip" style={{ backgroundColor: getStatusBadgeColor(c.status) }}>
                          {c.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td>{formatDate(c.createdAt)}</td>
                      <td>{c.escalated ? "⚡ Yes" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
