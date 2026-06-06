import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import LoginForm from "./register_and_login/loginPage.jsx";
import RegistrationForm from "./register_and_login/registerPage.jsx";
import LogOut from "./register_and_login/logoutPage.jsx";
import PageNotFound from "./pages/pageNotFound.jsx";
import AdminLogin from "./register_and_login/adminLoginPage.jsx";

import Home from "./pages/home.jsx";
import AdminHome from "./pages/AdminHome.jsx";
import AdminCreateUser from "./pages/AdminCreateUser.jsx";

import VerifyEmail from "./pages/verify/verifyEmail.jsx";
import ResendVerification from "./pages/verify/resendVerification.jsx";

import { ProtectedRoute } from "./store/protectedRoute.jsx";
import { useAuth } from "./store/authContext.jsx";

function App() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Root - Smart Redirect after Login */}
        <Route
          path="/"
          element={
            isAuthenticated 
              ? <Navigate 
                  to={user?.role?.toLowerCase() === "admin" ? "/admin" : "/home"} 
                  replace 
                />
              : <Navigate to="/login" replace />
          }
        />

        {/* Public Routes - Same Login for both */}
        <Route path="/login" element={<LoginForm />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/registration" element={<RegistrationForm />} />
        <Route path="/logout" element={<LogOut />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/resend-verification" element={<ResendVerification />} />

        {/* === USER ONLY ROUTES === */}
        <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
          <Route path="/home" element={<Home />} />
        </Route>

        {/* === ADMIN ONLY ROUTES === */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/create-user" element={<AdminCreateUser />} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Router>
  );
}

export default App;