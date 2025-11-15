//SideQuest\E-Mysore\e-mysore-frontend\src\components\ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, requireRole }) {
  const token = localStorage.getItem("emysore_token");
  const role = localStorage.getItem("emysore_role");

  if (!token) {
 
    return <Navigate to="/login" replace />;
  }

  if (requireRole && role !== requireRole) {
   
    return <Navigate to="/login" replace />;
  }

  return children;
}
