// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, requireRole }) {
  const token = localStorage.getItem("emysore_token");
  const role = localStorage.getItem("emysore_role")?.toUpperCase();
  const location = useLocation();

  // No token → redirect to correct login page
  if (!token) {
    if (location.pathname.startsWith("/admin")) {
      return <Navigate to="/admin/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // Wrong role → deny access
  if (requireRole && role !== requireRole.toUpperCase()) {
    return <Navigate to="/no-access" replace />;
  }

  return children;
}
