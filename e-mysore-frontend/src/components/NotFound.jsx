import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #020617 0%, #0f172a 55%, #111827 100%)",
        color: "#e5e7eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "10px",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <h1 style={{ fontSize: "40px", margin: 0 }}>404</h1>
      <p style={{ margin: 0, fontSize: "14px", color: "#9ca3af" }}>
        The page you’re looking for doesn’t exist.
      </p>
      <Link
        to="/"
        style={{
          marginTop: "8px",
          textDecoration: "none",
          padding: "8px 16px",
          borderRadius: "999px",
          background: "#2563eb",
          color: "#fff",
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        Go home
      </Link>
    </div>
  );
}
