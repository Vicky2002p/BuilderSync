// src/components/Layout/Sidebar.jsx
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ChartBarIcon,
  DocumentIcon,
  TruckIcon,
  UserGroupIcon,
  HomeIcon,
  Cog6ToothIcon,
  PresentationChartLineIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  CubeIcon,
  BuildingOfficeIcon,
  FolderIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { supabase } from "../../utils/supabaseClient";
import {
  getProjectById,
  getProfile,
  getCompany,
  clearCache,
} from "../../utils/api";

const Sidebar = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [userName, setUserName] = useState("User");
  const [profileImage, setProfileImage] = useState(null);
  const [project, setProject] = useState(null);
  const [companyImage, setCompanyImage] = useState(null);
  const [companyName, setCompanyName] = useState("BuildVision");
  const popoverRef = useRef(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const projectData = await getProjectById(id);
        setProject({
          id: projectData.id,
          name: projectData.name,
          category: projectData.category,
          model3DUrl: projectData.model3durl,
        });
      } catch (err) {
        console.error("Project fetch error:", err);
        setProject(null);
      }
    };
    if (id) {
      fetchProject();
    }
  }, [id]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const profile = await getProfile();
        setUserName(`${profile.first_name} ${profile.last_name || ""}`.trim());
        if (profile.image) {
          setProfileImage(profile.image);
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        setUserName("User");
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const company = await getCompany();
        if (company) {
          setCompanyName(company.name || "BuildVision");
          if (company.image) {
            setCompanyImage(company.image);
          }
        }
      } catch (err) {
        console.error("Failed to fetch company:", err);
        setCompanyImage(null);
      }
    };
    fetchCompany();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleImageError = () => setProfileImage(null);
  const handleCompanyImageError = () => setCompanyImage(null);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem("authToken");
      clearCache();
      toast.success("Logged out successfully! 👋");
      navigate("/signin");
      setIsPopoverOpen(false);
      setIsSidebarOpen(false);
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Logout failed: " + err.message);
    }
  };

  const navLinks = [
    {
      to: `/projects`,
      label: "Projects",
      icon: FolderIcon,
      section: "main",
    },
    {
      to: `/dashboard/${id}/dashboard`,
      label: "Dashboard",
      icon: HomeIcon,
      section: "main",
    },
    {
      to: `/dashboard/${id}/build-progress`,
      label: "Build Progress",
      icon: ChartBarIcon,
      section: "project",
    },
    {
      to: `/dashboard/${id}/sales-progress`,
      label: "Sales Progress",
      icon: PresentationChartLineIcon,
      section: "project",
    },
    {
      to: `/dashboard/${id}/material-tracking`,
      label: "Materials",
      icon: TruckIcon,
      section: "project",
    },
    {
      to: `/dashboard/${id}/documents`,
      label: "Documents",
      icon: DocumentIcon,
      section: "resources",
    },
    {
      to: `/dashboard/${id}/request-buyers`,
      label: "Buyers",
      icon: UserGroupIcon,
      section: "resources",
    },
    {
      to: `/dashboard/${id}/settings`,
      label: "Settings",
      icon: Cog6ToothIcon,
      section: "settings",
    },
  ];

  const categoryMap = {
    CNST: "Construction",
    GD: "Goods",
    SRV: "Services",
    SRVTGD: "Services + Goods",
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const mainLinks = navLinks.filter((link) => link.section === "main");
  const projectLinks = navLinks.filter((link) => link.section === "project");
  const resourceLinks = navLinks.filter((link) => link.section === "resources");
  const settingsLinks = navLinks.filter((link) => link.section === "settings");

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden animate-fade-in"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-builderSync-dark border-r border-builderSync-border/30 flex flex-col z-50 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-out font-inter`}
      >
        {/* Header */}
        <div className="px-6 pt-8 pb-6 border-b border-builderSync-border/30">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {companyImage ? (
                <img
                  src={companyImage}
                  alt="Company"
                  className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                  onError={handleCompanyImageError}
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-builderSync-accent flex items-center justify-center text-xs font-bold text-builderSync-dark flex-shrink-0">
                  {getInitials(companyName)}
                </div>
              )}
              <span className="text-base font-semibold text-builderSync-text truncate">
                {companyName}
              </span>
            </div>

            <button
              className="md:hidden p-1.5 rounded-md hover:bg-builderSync-card transition-colors"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <XMarkIcon className="w-5 h-5 text-builderSync-text/60" />
            </button>
          </div>

          {/* Current Project */}
          {project && (
            <div className="group cursor-pointer">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-builderSync-card/30 hover:bg-builderSync-card/50 border border-builderSync-border/20 hover:border-builderSync-border/40 transition-all duration-200">
                <div className="w-8 h-8 rounded-md bg-builderSync-accent/10 flex items-center justify-center flex-shrink-0">
                  {project.model3DUrl ? (
                    <CubeIcon className="w-4 h-4 text-builderSync-accent" />
                  ) : (
                    <BuildingOfficeIcon className="w-4 h-4 text-builderSync-accent" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-builderSync-text/40 mb-0.5 font-medium">
                    Active Project
                  </p>
                  <p className="text-sm font-semibold text-builderSync-text truncate">
                    {project.name}
                  </p>
                </div>
                <ChevronRightIcon className="w-4 h-4 text-builderSync-text/30 group-hover:text-builderSync-text/50 transition-colors flex-shrink-0" />
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6" aria-label="Main navigation">
          <div className="space-y-8">
            {/* Main Section */}
            <div className="space-y-1">
              {mainLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                      isActive
                        ? "bg-builderSync-accent text-builderSync-dark font-medium"
                        : "text-builderSync-text/60 hover:text-builderSync-text hover:bg-builderSync-card/40 font-normal"
                    }`}
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${
                      isActive ? "" : "group-hover:scale-105 transition-transform"
                    }`} />
                    <span className="text-sm">{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Project Section */}
            {projectLinks.length > 0 && (
              <div className="space-y-1">
                <h3 className="px-3 text-[11px] font-semibold text-builderSync-text/40 uppercase tracking-wider mb-2">
                  Project
                </h3>
                {projectLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                        isActive
                          ? "bg-builderSync-accent text-builderSync-dark font-medium"
                          : "text-builderSync-text/60 hover:text-builderSync-text hover:bg-builderSync-card/40 font-normal"
                      }`}
                      onClick={() => setIsSidebarOpen(false)}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${
                        isActive ? "" : "group-hover:scale-105 transition-transform"
                      }`} />
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Resources Section */}
            {resourceLinks.length > 0 && (
              <div className="space-y-1">
                <h3 className="px-3 text-[11px] font-semibold text-builderSync-text/40 uppercase tracking-wider mb-2">
                  Resources
                </h3>
                {resourceLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                        isActive
                          ? "bg-builderSync-accent text-builderSync-dark font-medium"
                          : "text-builderSync-text/60 hover:text-builderSync-text hover:bg-builderSync-card/40 font-normal"
                      }`}
                      onClick={() => setIsSidebarOpen(false)}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${
                        isActive ? "" : "group-hover:scale-105 transition-transform"
                      }`} />
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Settings Section */}
            {settingsLinks.length > 0 && (
              <div className="space-y-1">
                {settingsLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                        isActive
                          ? "bg-builderSync-accent text-builderSync-dark font-medium"
                          : "text-builderSync-text/60 hover:text-builderSync-text hover:bg-builderSync-card/40 font-normal"
                      }`}
                      onClick={() => setIsSidebarOpen(false)}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${
                        isActive ? "" : "group-hover:scale-105 transition-transform"
                      }`} />
                      <span className="text-sm">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* User Profile */}
        <div className="relative px-4 py-4 border-t border-builderSync-border/30">
          <button
            onClick={() => setIsPopoverOpen(!isPopoverOpen)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-builderSync-card/40 transition-all duration-200"
            aria-label="User menu"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt={userName}
                className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                onError={handleImageError}
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-builderSync-accent flex items-center justify-center text-xs font-bold text-builderSync-dark flex-shrink-0">
                {getInitials(userName)}
              </div>
            )}
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-medium text-builderSync-text truncate">
                {userName}
              </p>
            </div>
            <ChevronRightIcon className={`w-4 h-4 text-builderSync-text/30 transition-transform duration-200 flex-shrink-0 ${
              isPopoverOpen ? "rotate-90" : ""
            }`} />
          </button>

          {/* User Menu Popover */}
          {isPopoverOpen && (
            <div
              ref={popoverRef}
              className="absolute bottom-full left-4 right-4 mb-2 bg-builderSync-card border border-builderSync-border/50 rounded-lg shadow-xl overflow-hidden animate-slide-in"
            >
              <Link
                to="/profile"
                className="flex items-center gap-3 px-4 py-3 text-sm text-builderSync-text hover:bg-builderSync-dark/30 transition-colors"
                onClick={() => {
                  setIsPopoverOpen(false);
                  setIsSidebarOpen(false);
                }}
              >
                <UserGroupIcon className="w-4 h-4" />
                <span>Profile</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 text-sm text-builderSync-text hover:bg-builderSync-dark/30 transition-colors border-t border-builderSync-border/30"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Menu Button */}
      {!isSidebarOpen && (
        <button
          className="fixed top-6 left-6 md:hidden z-50 w-11 h-11 rounded-lg bg-builderSync-card border border-builderSync-border/50 hover:border-builderSync-accent/50 flex items-center justify-center text-builderSync-text shadow-lg transition-all duration-200"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Bars3Icon className="w-5 h-5" />
        </button>
      )}
    </>
  );
};

export default Sidebar;