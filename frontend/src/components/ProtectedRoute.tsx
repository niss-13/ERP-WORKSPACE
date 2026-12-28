
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  // Get the current login status
  const { user, loading } = useAuth();

  // Wait until the login check is complete
  if (loading) {
    return <div className="p-8 text-[#514768]">Loading...</div>;
  }

  // Redirect users who are not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Allow logged-in users to access the page
  return <Outlet />;
}

export default ProtectedRoute;
