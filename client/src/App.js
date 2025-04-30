import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { createContext, useState, useEffect, useContext, useRef } from "react";
import { supabase } from "./utils/supabaseClient";
import { getProfile, clearCache } from "./utils/api";
import Landing from "./pages/home/Landing";
import SignIn from "./pages/home/SignIn";
import ForgotPassword from "./pages/home/ForgotPassword";
import ResetPassword from "./pages/home/ResetPassword";
import Projects from "./pages/project/Projects";
import Dashboard from "./pages/dashboard/Dashboard";
import BuildProgress from "./pages/dashboard/BuildProgress";
import SalesProgress from "./pages/dashboard/SalesProgress";
import Settings from "./pages/project/Settings";
import Tenders from "./pages/project/Tenders";
import ProjectSidebar from "./pages/project/ProjectSidebar";
import Company from "./pages/project/Company";
import Overview from "./pages/project/Overview";
import Sidebar from "./pages/dashboard/Sidebar";
import toast from "react-hot-toast";

export const UserContext = createContext({
  user: null,
  setUser: () => {},
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  isLoading: true,
});

// Loading component for better UX
const LoadingScreen = () => (
  <div className="min-h-screen bg-builderSync-dark text-builderSync-text flex items-center justify-center">
    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-builderSync-accent"></div>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useContext(UserContext);
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;
  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/signin" state={{ from: location }} replace />
  );
};

// Layout for project-specific routes with project Sidebar
const ProjectLayout = () => (
  <ProtectedRoute>
    <div className="flex">
      <Sidebar />
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  </ProtectedRoute>
);

// Layout for authenticated routes with ProjectSidebar (non-project pages)
const AuthLayout = () => (
  <ProtectedRoute>
    <div className="flex">
      <ProjectSidebar />
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  </ProtectedRoute>
);

function AppContent() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const isCheckingAuth = useRef(false);
  const authTimeoutRef = useRef(null);

  const login = (token, userData) => {
    localStorage.setItem("authToken", token);
    setUser(userData);
    setIsAuthenticated(true);
    navigate("/projects");
  };

  const logout = async () => {
    if (window.confirm("Are you sure you want to log out?")) {
      try {
        await supabase.auth.signOut();
      } catch (error) {
        console.error("Error signing out:", error);
      }
      if (authTimeoutRef.current) {
        clearTimeout(authTimeoutRef.current);
      }
      localStorage.removeItem("authToken");
      clearCache();
      setUser(null);
      setIsAuthenticated(false);
      navigate("/signin");
    }
  };

  const refreshToken = async () => {
    try {
      const { data, error } = await supabase.auth.refreshSession();
      if (error) throw error;
      if (data?.session?.access_token) {
        localStorage.setItem("authToken", data.session.access_token);
      }
    } catch (err) {
      console.error("Failed to refresh token:", err);
      toast.error("Session expired. Please sign in again.");
      logout();
    }
  };

  const checkAuth = async () => {
    if (isCheckingAuth.current) return;
    isCheckingAuth.current = true;
    setIsLoading(true);
    const publicRoutes = [
      "/",
      "/signin",
      "/forgot-password",
      "/reset-password",
    ];
    const isPublicRoute = publicRoutes.some(
      (route) =>
        location.pathname === route || location.pathname.startsWith(route + "/")
    );

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setUser(null);
        setIsAuthenticated(false);
        if (!isPublicRoute) navigate("/signin");
        return;
      }

      const decoded = JSON.parse(atob(token.split(".")[1]));
      const exp = decoded.exp * 1000;
      const refreshTime = exp - Date.now() - 5 * 60 * 1000; // Refresh 5 min before expiry

      if (authTimeoutRef.current) {
        clearTimeout(authTimeoutRef.current);
      }
      authTimeoutRef.current = setTimeout(
        () => {
          refreshToken();
        },
        refreshTime > 0 ? refreshTime : 0
      );

      const profile = await getProfile();
      setUser(profile);
      setIsAuthenticated(true);
      if (location.pathname === "/signin") navigate("/projects");
    } catch (err) {
      console.error("Auth check failed:", err);
      localStorage.removeItem("authToken");
      clearCache();
      setUser(null);
      setIsAuthenticated(false);
      if (!isPublicRoute && err.message.includes("Authentication failed")) {
        toast.error("Authentication failed. Please sign in again.");
        navigate("/signin");
      }
    } finally {
      isCheckingAuth.current = false;
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const debounce = (func, wait) => {
      let timeout;
      return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
      };
    };
    const debouncedCheckAuth = debounce(checkAuth, 100);

    debouncedCheckAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN" && session) {
          localStorage.setItem("authToken", session.access_token);
          setIsAuthenticated(true);
          checkAuth();
        } else if (event === "SIGNED_OUT") {
          localStorage.removeItem("authToken");
          clearCache();
          setUser(null);
          setIsAuthenticated(false);
          navigate("/signin");
        } else if (event === "TOKEN_REFRESHED" && session) {
          localStorage.setItem("authToken", session.access_token);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
      if (authTimeoutRef.current) {
        clearTimeout(authTimeoutRef.current);
      }
    };
  }, [location.pathname]);

  const authContextValue = {
    user,
    setUser,
    isAuthenticated,
    login,
    logout,
    isLoading,
  };

  return (
    <UserContext.Provider value={authContextValue}>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<AuthLayout />}>
          <Route path="/company" element={<Company />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/tenders" element={<Tenders />} />
        </Route>
        <Route path="/dashboard/:id" element={<ProjectLayout />}>
          <Route path="build-progress" element={<BuildProgress />} />
          <Route path="sales-progress" element={<SalesProgress />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold mb-4">
                  404 - Page Not Found
                </h1>
                <p className="mb-6">
                  The page you're looking for doesn't exist.
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="px-4 py-2 bg-builderSync-primary text-white rounded hover:bg-builderSync-primary-dark"
                >
                  Go Home
                </button>
              </div>
            </div>
          }
        />
      </Routes>
    </UserContext.Provider>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
