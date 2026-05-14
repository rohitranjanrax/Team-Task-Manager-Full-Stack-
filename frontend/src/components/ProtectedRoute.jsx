import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, role }) {
  const { user, token, loading } = useAuth();

  //  Loading state (prevents flicker)
  if (loading) {
    return <div style={{ padding: "20px" }}>Loading...</div>;
  }

  //  Not logged in
  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  //  Role-based protection (Admin / Member)
  if (role && user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  //  Allow access
  return children;
}

export default ProtectedRoute;