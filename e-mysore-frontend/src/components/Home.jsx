//SideQuest\E-Mysore\e-mysore-frontend\src\components\Home.jsx
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const [complaints, setComplaints] = useState([]);
  const [resolvedRate, setResolvedRate] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("http://localhost:8080/api/complaints", {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setComplaints(data);

      // Calculate resolve rate for THIS month
      const thisMonth = new Date().getMonth();
      const monthly = data.filter(c => {
        try {
          return new Date(c.createdAt).getMonth() === thisMonth;
        } catch {
          return false; // Skip invalid dates
        }
      });

      const resolvedMonthly = monthly.filter(c =>
        ["RESOLVED", "CLOSED"].includes(c.status?.toUpperCase())
      ).length;

      const rate = monthly.length > 0
        ? Math.round((resolvedMonthly / monthly.length) * 100)
        : 0;

      setResolvedRate(rate);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      setError("Failed to load complaints. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 20000); // Auto refresh every 20s
    return () => clearInterval(interval);
  }, [fetchComplaints]);

  const latestComplaints = [...complaints]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 6);

  const progressFromStatus = (status) => {
    const s = status?.toUpperCase();
    if (s === "RESOLVED" || s === "CLOSED") return "100%";
    if (s === "IN_PROGRESS") return "70%";
    if (s === "OPEN") return "35%";
    if (s === "PENDING") return "10%";
    return "5%";
  };

  const getStatusColor = (status) => {
    const s = status?.toLowerCase();
    switch(s) {
      case 'pending': return '#f59e0b';
      case 'open': return '#3b82f6';
      case 'in_progress': return '#0ea5e9';
      case 'resolved':
      case 'closed': return '#10b981';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading-screen">
          <div className="spinner"></div>
          <p>Loading live data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="bg-gradient"></div>
      <div className="shape-1"></div>
      <div className="shape-2"></div>
      <div className="shape-3"></div>
      <div className="grid-overlay"></div>

      <div className="home-content">
        <section className="hero-section">
          <div className="hero-text">
            <div className="hero-badge">🚀 Live in Mysore</div>
            <p className="hero-kicker">Your City. Your Voice. One Platform.</p>

            <h1 className="hero-title">
              Report & Resolve Civic Issues
              <span className="hero-gradient"> Instantly</span>
            </h1>

            <p className="hero-subtitle">
              File complaints, track status in real-time and help improve your locality.
            </p>

            <div className="hero-actions">
              <Link to="/complaint" className="cta-primary">
                📝 Start Reporting
              </Link>
              <a href="#latest" className="cta-secondary">
                Latest Updates
              </a>
            </div>

            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">{complaints.length.toLocaleString()}</div>
                <div className="stat-label">Complaints Logged</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{resolvedRate}%</div>
                <div className="stat-label">Resolved This Month</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">24h</div>
                <div className="stat-label">Avg Response</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            {latestComplaints[0] ? (
              <div className="mockup-screen">
                <div className="screen-header">
                  <span 
                    className="status-active"
                    style={{ 
                      backgroundColor: `${getStatusColor(latestComplaints[0].status)}20`, 
                      borderColor: `${getStatusColor(latestComplaints[0].status)}40` 
                    }}
                  >
                    {latestComplaints[0].status || 'Active'}
                  </span>
                  <span className="status-id">#CMP-{latestComplaints[0].id}</span>
                </div>
                <div className="screen-content">
                  <div className="issue-preview">
                    <div className="issue-icon">📍</div>
                    <div className="issue-details">
                      <div className="issue-title">{latestComplaints[0].title}</div>
                      <div className="issue-location">{latestComplaints[0].location}</div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ 
                            width: progressFromStatus(latestComplaints[0].status),
                            backgroundColor: getStatusColor(latestComplaints[0].status)
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mockup-placeholder">
                <p>No recent complaints</p>
              </div>
            )}
          </div>
        </section>

        {error && (
          <div className="error-banner">
            ⚠️ {error} <button onClick={fetchComplaints}>Retry</button>
          </div>
        )}

        <section id="latest" className="section">
          <div className="section-header">
            <h2 className="section-title">Latest Complaints</h2>
            <p className="section-subtitle">
              Updated automatically every 20 seconds • {complaints.length} total
            </p>
          </div>

          {latestComplaints.length > 0 ? (
            <div className="latest-grid">
              {latestComplaints.map(c => (
                <div key={c.id} className="complaint-card">
                  <div className="card-title">{c.title}</div>
                  <div className="card-location">📌 {c.location}</div>

                  <div className="progress-bar small">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: progressFromStatus(c.status),
                        backgroundColor: getStatusColor(c.status)
                      }}
                    />
                  </div>

                  <div 
                    className="status-tag"
                    style={{ backgroundColor: getStatusColor(c.status) }}
                  >
                    {c.status || 'Pending'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No complaints yet. Be the first to report an issue! 🚀</p>
            </div>
          )}
        </section>

        <section className="section workflow-section">
          <div className="section-header">
            <h2 className="section-title">Simple 3-Step Process</h2>
            <p className="section-subtitle">
              From report to resolution in minutes, not months.
            </p>
          </div>

          <div className="workflow-grid">
            <div className="workflow-step active">
              <div className="step-number">01</div>
              <div className="step-icon">📍</div>
              <h3 className="step-title">Report Issue</h3>
              <p>Snap photo, add location & description</p>
            </div>
            <div className="workflow-step">
              <div className="step-number">02</div>
              <div className="step-icon">📡</div>
              <h3 className="step-title">Smart Routing</h3>
              <p>AI assigns to right department instantly</p>
            </div>
            <div className="workflow-step">
              <div className="step-number">03</div>
              <div className="step-icon">✅</div>
              <h3 className="step-title">Track & Resolve</h3>
              <p>Real-time updates + photo verification</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
