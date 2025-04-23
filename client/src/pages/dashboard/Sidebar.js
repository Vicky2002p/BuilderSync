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
  const popoverRef = useRef(null);

  // Fetch project by id
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const projectData = await getProjectById(id);
        setProject({
          id: projectData.id,
          name: projectData.name,
          street: projectData.street,
          city: projectData.city,
          state: projectData.state,
          country: projectData.country,
          zip_code: projectData.zip_code,
          category: projectData.category,
          floors: projectData.floors,
          model3DUrl: projectData.model3durl,
          updatedAt: projectData.created_at,
        });
      } catch (err) {
        console.error("Project fetch error:", err);
        toast.error("Failed to fetch project: " + err.message);
        setProject(null);
      }
    };
    if (id) {
      fetchProject();
    }
  }, [id]);

  // Fetch user profile
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const profile = await getProfile();
        setUserName(`${profile.first_name} ${profile.last_name || ""}`);
        if (profile.image) {
          setProfileImage(profile.image);
          console.log("Found profile image:", profile.image);
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        setUserName("User");
      }
    };
    fetchUser();
  }, []);

  // Fetch company data
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const company = await getCompany();
        if (company && company.image) {
          setCompanyImage(company.image);
          console.log("Company image loaded:", company.image);
        }
      } catch (err) {
        console.error("Failed to fetch company:", err);
        setCompanyImage(null);
      }
    };
    fetchCompany();
  }, []);

  // Close popover on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setIsPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle image loading errors
  const handleImageError = () => {
    console.log("Profile image failed to load, falling back to initials");
    setProfileImage(null);
  };

  const handleCompanyImageError = () => {
    console.log("Company image failed to load, falling back to initials");
    setCompanyImage(null);
  };

  // Handle direct logout
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem("authToken");
      clearCache();
      toast.success("Logged out successfully!");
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
      icon: UserGroupIcon,
    },
    {
      to: `/dashboard/${id}/build-progress`,
      label: "Build Progress",
      icon: ChartBarIcon,
    },
    {
      to: `/dashboard/${id}/sales-progress`,
      label: "Sales Progress",
      icon: PresentationChartLineIcon,
    },
    {
      to: `/dashboard/${id}/dashboard`,
      label: "Dashboard",
      icon: HomeIcon,
    },
    {
      to: `/dashboard/${id}/documents`,
      label: "Documents",
      icon: DocumentIcon,
    },
    {
      to: `/dashboard/${id}/material-tracking`,
      label: "Material Tracking",
      icon: TruckIcon,
    },
    {
      to: `/dashboard/${id}/request-buyers`,
      label: "Request Buyers",
      icon: UserGroupIcon,
    },
    {
      to: `/dashboard/${id}/settings`,
      label: "Settings",
      icon: Cog6ToothIcon,
    },
  ];

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-[#1A1A1A] p-6 flex flex-col z-50 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-in-out font-inter`}
      >
        <div className="mb-8">
          <div className="flex items-center mb-2">
            {companyImage ? (
              <img
                src={companyImage}
                alt="Company logo"
                className="w-8 h-8 rounded-md object-cover mr-3"
                onError={handleCompanyImageError}
              />
            ) : (
              <div className="w-8 h-8 rounded-md bg-[#444444] flex items-center justify-center text-sm font-semibold text-[#E0E0E0] mr-3">
                BV
              </div>
            )}
            <h1 className="text-xl font-bold text-[#E0E0E0] truncate">
              {project ? project.name : "Project"}
            </h1>
          </div>

          {project && (
            <p className="text-sm text-[#B0B0B0] ml-11">
              {project.category === "CNST"
                ? "Construction"
                : project.category === "GD"
                ? "Goods"
                : project.category === "SRV"
                ? "Services"
                : "Services Related to Goods"}
            </p>
          )}

          <button
            className="md:hidden absolute top-6 right-6 text-[#B0B0B0] hover:text-[#E0E0E0]"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <svg
              className="w-6 h-6"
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

        <nav className="flex-1" aria-label="Project navigation">
          {navLinks.map((link, index) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 py-2 px-4 rounded-md mb-2 font-semibold transition animate-slide-in ${
                  location.pathname === link.to
                    ? "text-[#E0E0E0] bg-[#A0A0A0]/20"
                    : "text-[#B0B0B0] hover:text-[#E0E0E0] hover:bg-[#2A2A2A]"
                }`}
                onClick={() => setIsSidebarOpen(false)}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative mt-auto">
          <button
            onClick={() => setIsPopoverOpen(!isPopoverOpen)}
            className="flex items-center gap-2 w-full py-2 px-4 text-[#B0B0B0] rounded-md font-semibold hover:bg-[#2A2A2A] hover:text-[#E0E0E0] transition animate-slide-in"
            aria-label={`User menu for ${userName}`}
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt={`${userName}'s profile`}
                className="w-8 h-8 rounded-md object-cover"
                onError={handleImageError}
              />
            ) : (
              <div className="w-8 h-8 rounded-md bg-[#444444] flex items-center justify-center text-sm font-semibold text-[#E0E0E0]">
                {userName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </div>
            )}
            <span>{userName}</span>
          </button>
          {isPopoverOpen && (
            <div
              ref={popoverRef}
              className="absolute bottom-16 left-4 w-48 bg-[#2A2A2A] border border-[#444444] rounded-md shadow-lg animate-fade-in"
            >
              <Link
                to="/settings"
                className="block px-4 py-2 text-[#B0B0B0] hover:bg-[#3A3A3A] hover:text-[#E0E0E0] transition"
                onClick={() => {
                  setIsPopoverOpen(false);
                  setIsSidebarOpen(false);
                }}
              >
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-[#B0B0B0] hover:bg-[#3A3A3A] hover:text-[#E0E0E0] transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      {!isSidebarOpen && (
        <button
          className="fixed top-4 left-4 md:hidden z-50 text-[#B0B0B0] hover:text-[#E0E0E0] p-2 rounded-md bg-[#2A2A2A] hover:bg-[#3A3A3A] transition"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <svg
            className="w-6 h-6"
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
        </button>
      )}
    </>
  );
};

export default Sidebar;
