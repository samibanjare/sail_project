import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./authContext.jsx";
import AppLayout from "../layouts/appLayout.jsx";

export const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user?.role?.toLowerCase().trim();

  // If no role or invalid role
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has permission for this route group
  const hasAccess = allowedRoles.includes(userRole);

  if (!hasAccess) {
    // Redirect user to their correct dashboard
    const redirectPath = userRole === "admin" ? "/admin" : "/home";
    return <Navigate to={redirectPath} replace />;
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
};