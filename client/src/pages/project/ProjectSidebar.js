// src/components/ProjectSidebar/ProjectSidebar.jsx
import { useState, useEffect, useRef, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UserContext } from "../../App";
import { supabase } from "../../utils/supabaseClient";
import { getCompany, clearCache } from "../../utils/api";
import {
  FolderIcon,
  DocumentDuplicateIcon,
  Cog6ToothIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
  BellIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

const ProjectSidebar = () => {
  const { user } = useContext(UserContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [companyImage, setCompanyImage] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const [notifications, setNotifications] = useState(0);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const popoverRef = useRef(null);
  const sidebarRef = useRef(null);
  const userButtonRef = useRef(null);

  const navLinks = [
    {
      to: "/overview",
      label: "Overview",
      icon: ChartBarIcon,
      badge: null,
    },
    {
      to: "/company",
      label: "Company",
      icon: BuildingOfficeIcon,
      badge: null,
    },
    {
      to: "/projects",
      label: "Projects",
      icon: FolderIcon,
      badge: null,
    },
    {
      to: "/tenders",
      label: "Tenders",
      icon: DocumentDuplicateIcon,
      badge: notifications > 0 ? notifications : null,
    },
    {
      to: "/settings",
      label: "Settings",
      icon: Cog6ToothIcon,
      badge: null,
    },
  ];

  // Set user info from context
  useEffect(() => {
    if (user) {
      console.log("User context in sidebar:", user);

      // Set user name
      let displayName = "User";
      if (user.first_name) {
        displayName = `${user.first_name} ${user.last_name || ""}`.trim();
      } else if (user.name) {
        displayName = user.name;
      } else if (user.email) {
        displayName = user.email.split("@")[0];
      }
      setUserName(displayName);

      // Set user email
      setUserEmail(user.email || "");

      // Set profile image
      setProfileImage(user.image || null);
    }
  }, [user]);

  // Fetch company data
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const company = await getCompany();
        if (company) {
          setCompanyName(company.name || "builderSync");
          setCompanyImage(company.image || null);
        }
      } catch (err) {
        console.error("Failed to fetch company:", err);
        setCompanyName("builderSync");
        setCompanyImage(null);
      }
    };
    fetchCompany();
  }, []);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Close popover if clicking outside
      if (
        isPopoverOpen &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target) &&
        userButtonRef.current &&
        !userButtonRef.current.contains(event.target)
      ) {
        setIsPopoverOpen(false);
      }

      // Close sidebar on mobile when clicking outside
      if (
        isSidebarOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        window.innerWidth < 768
      ) {
        // Don't close if clicking the menu button
        const menuButton = document.querySelector(
          '[aria-label="Open sidebar"]'
        );
        if (menuButton && menuButton.contains(event.target)) {
          return;
        }
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isPopoverOpen, isSidebarOpen]);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 768) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isSidebarOpen]);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
    setIsPopoverOpen(false);
  }, [location.pathname]);

  // Handle logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      await supabase.auth.signOut();
      localStorage.removeItem("authToken");
      clearCache();
      toast.success("Logged out successfully! 👋", { duration: 3000 });
      setIsPopoverOpen(false);
      setIsSidebarOpen(false);
      navigate("/signin", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Logout failed. Please try again.");
      setIsLoggingOut(false);
    }
  };

  // Handle image errors
  const handleImageError = () => {
    console.log("Profile image failed to load");
    setProfileImage(null);
  };

  const handleCompanyImageError = () => {
    console.log("Company image failed to load");
    setCompanyImage(null);
  };

  // Get user initials
  const getUserInitials = () => {
    if (!userName) return "U";
    return userName
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Get company initials
  const getCompanyInitials = () => {
    if (!companyName) return "BS";
    return companyName
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Handle new project navigation
  const handleNewProject = () => {
    setIsSidebarOpen(false);
    navigate("/projects/new");
  };

  return (
    <>
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-fade-in"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-builderSync-card to-builderSync-dark border-r border-builderSync-border flex flex-col z-50 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-out shadow-2xl`}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Company header */}
        <div className="p-6 border-b border-builderSync-border flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/company"
              className="flex items-center gap-3 group flex-1 min-w-0"
              onClick={() => window.innerWidth < 768 && setIsSidebarOpen(false)}
            >
              {companyImage ? (
                <div className="relative flex-shrink-0">
                  <img
                    src={companyImage}
                    alt={companyName}
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-builderSync-border group-hover:ring-builderSync-accent transition-all duration-300"
                    onError={handleCompanyImageError}
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-builderSync-accent/0 to-builderSync-accent/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-builderSync-accent to-builderSync-hover flex items-center justify-center text-sm font-bold text-builderSync-dark flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  {getCompanyInitials()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold text-builderSync-text truncate group-hover:text-builderSync-accent transition-colors duration-300">
                  {companyName || "builderSync"}
                </h1>
                <p className="text-xs text-builderSync-text/50">Workspace</p>
              </div>
            </Link>

            {/* Close button for mobile */}
            <button
              className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-builderSync-text/70 hover:text-builderSync-accent hover:bg-builderSync-border/50 transition-all duration-200 flex-shrink-0"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Notifications badge */}
          {notifications > 0 && (
            <Link
              to="/notifications"
              className="flex items-center gap-2 px-3 py-2 bg-builderSync-accent/10 border border-builderSync-accent/20 rounded-lg hover:bg-builderSync-accent/20 transition-colors duration-200 group"
              onClick={() => window.innerWidth < 768 && setIsSidebarOpen(false)}
            >
              <BellIcon className="w-4 h-4 text-builderSync-accent group-hover:scale-110 transition-transform duration-200" />
              <span className="text-xs text-builderSync-text/80 font-medium flex-1">
                {notifications} new notification{notifications !== 1 ? "s" : ""}
              </span>
              <svg
                className="w-4 h-4 text-builderSync-accent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-builderSync-accent/50 scrollbar-track-transparent hover:scrollbar-thumb-builderSync-accent">
          <div className="space-y-1">
            {navLinks.map((link, index) => {
              const Icon = link.icon;
              const isActive =
                location.pathname === link.to ||
                (link.to !== "/overview" &&
                  location.pathname.startsWith(link.to));

              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`group relative flex items-center gap-3 py-3 px-4 rounded-xl font-semibold transition-all duration-200 animate-slide-in ${
                    isActive
                      ? "text-builderSync-dark bg-gradient-to-r from-builderSync-accent to-builderSync-hover shadow-lg shadow-builderSync-accent/30"
                      : "text-builderSync-text/70 hover:text-builderSync-text hover:bg-builderSync-border/30"
                  }`}
                  onClick={() =>
                    window.innerWidth < 768 && setIsSidebarOpen(false)
                  }
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-builderSync-dark rounded-r-full" />
                  )}

                  <Icon
                    className={`w-5 h-5 flex-shrink-0 ${
                      isActive
                        ? ""
                        : "group-hover:scale-110 transition-transform duration-200"
                    }`}
                  />
                  <span className="flex-1 truncate">{link.label}</span>

                  {/* Badge */}
                  {link.badge && (
                    <span className="flex items-center justify-center min-w-[20px] h-5 px-2 rounded-full bg-red-500 text-white text-xs font-bold flex-shrink-0 animate-pulse">
                      {link.badge}
                    </span>
                  )}

                  {/* Hover effect */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-builderSync-accent/0 to-builderSync-accent/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Divider */}
          <div className="my-4 border-t border-builderSync-border/50" />

          {/* Quick actions */}
          <div className="space-y-1">
            <p className="px-4 py-2 text-xs font-bold text-builderSync-text/50 uppercase tracking-wider">
              Quick Actions
            </p>
            <button
              onClick={handleNewProject}
              className="w-full flex items-center gap-3 py-3 px-4 rounded-xl font-semibold text-builderSync-text/70 hover:text-builderSync-text hover:bg-builderSync-border/30 transition-all duration-200 group"
            >
              <PlusIcon className="w-5 h-5 group-hover:scale-110 group-hover:rotate-90 transition-all duration-200 flex-shrink-0" />
              <span className="flex-1 text-left truncate">New Project</span>
            </button>
          </div>
        </nav>

        {/* User profile section */}
        <div className="p-4 border-t border-builderSync-border flex-shrink-0">
          <div className="relative">
            <button
              ref={userButtonRef}
              onClick={() => setIsPopoverOpen(!isPopoverOpen)}
              className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl font-semibold transition-all duration-200 ${
                isPopoverOpen
                  ? "bg-builderSync-border/50 text-builderSync-text"
                  : "text-builderSync-text/70 hover:text-builderSync-text hover:bg-builderSync-border/30"
              }`}
              aria-label={`User menu for ${userName}`}
              aria-expanded={isPopoverOpen}
            >
              {/* Profile image or initials */}
              <div className="relative flex-shrink-0">
                {profileImage ? (
                  <>
                    <img
                      src={profileImage}
                      alt={`${userName}'s profile`}
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-builderSync-border"
                      onError={handleImageError}
                    />
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-builderSync-card" />
                  </>
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-builderSync-accent/30 to-builderSync-hover/30 border border-builderSync-accent/30 flex items-center justify-center text-sm font-bold text-builderSync-accent">
                    {getUserInitials()}
                  </div>
                )}
              </div>

              {/* User info */}
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-bold truncate">{userName}</p>
                <p className="text-xs text-builderSync-text/50 truncate">
                  {userEmail || "No email"}
                </p>
              </div>

              {/* Chevron */}
              <svg
                className={`w-5 h-5 transition-transform duration-200 flex-shrink-0 ${
                  isPopoverOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Popover menu */}
            {isPopoverOpen && (
              <div
                ref={popoverRef}
                className="absolute bottom-full left-4 right-4 mb-2 bg-builderSync-card border border-builderSync-border rounded-xl shadow-2xl overflow-hidden animate-slide-in z-50"
              >
                <Link
                  to="/settings/profile"
                  className="flex items-center gap-3 px-4 py-3 text-builderSync-text hover:bg-builderSync-border/30 transition-colors duration-200 group"
                  onClick={() => {
                    setIsPopoverOpen(false);
                    window.innerWidth < 768 && setIsSidebarOpen(false);
                  }}
                >
                  <UserCircleIcon className="w-5 h-5 text-builderSync-accent group-hover:scale-110 transition-transform duration-200 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">
                      View Profile
                    </p>
                    <p className="text-xs text-builderSync-text/50 truncate">
                      Manage your account
                    </p>
                  </div>
                </Link>

                <Link
                  to="/settings"
                  className="flex items-center gap-3 px-4 py-3 text-builderSync-text hover:bg-builderSync-border/30 transition-colors duration-200 group"
                  onClick={() => {
                    setIsPopoverOpen(false);
                    window.innerWidth < 768 && setIsSidebarOpen(false);
                  }}
                >
                  <Cog6ToothIcon className="w-5 h-5 text-builderSync-accent group-hover:scale-110 group-hover:rotate-90 transition-all duration-200 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">Settings</p>
                    <p className="text-xs text-builderSync-text/50 truncate">
                      Preferences & privacy
                    </p>
                  </div>
                </Link>

                <div className="border-t border-builderSync-border" />

                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-500/10 transition-colors duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200 flex-shrink-0" />
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {isLoggingOut ? "Signing out..." : "Sign Out"}
                    </p>
                    <p className="text-xs text-red-400/70 truncate">
                      End your session
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile menu button */}
      {!isSidebarOpen && (
        <button
          className="fixed top-4 left-4 md:hidden z-30 w-12 h-12 rounded-xl bg-builderSync-card border border-builderSync-border shadow-lg flex items-center justify-center text-builderSync-accent hover:text-builderSync-hover hover:border-builderSync-accent transition-all duration-300 hover:scale-110 active"
          disabled={isSidebarOpen}
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <svg
            className={`w-6 h-6 transition-opacity duration-200 ${
              isSidebarOpen ? "opacity-0" : "opacity-100"
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
          {isSidebarOpen && (
            <svg
              className="w-6 h-6 text-builderSync-accent absolute opacity-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
        </button>
      )}
    </>
  );
};

export default ProjectSidebar;
