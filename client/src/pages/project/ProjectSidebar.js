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
} from "@heroicons/react/24/outline";

const ProjectSidebar = () => {
  const { user } = useContext(UserContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [userName, setUserName] = useState("User");
  const [profileImage, setProfileImage] = useState(null);
  const [companyImage, setCompanyImage] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const popoverRef = useRef(null);

  const navLinks = [
    { to: "/company", label: "Company", icon: BuildingOfficeIcon },
    { to: "/projects", label: "Projects", icon: FolderIcon },
    { to: "/tenders", label: "Tenders", icon: DocumentDuplicateIcon },
    { to: "/settings", label: "Settings", icon: Cog6ToothIcon },
  ];

  // Set user name and profile image from context
  useEffect(() => {
    if (user) {
      console.log("User context in sidebar:", user); // Debug log

      // Set user name
      if (user.first_name) {
        setUserName(`${user.first_name} ${user.last_name || ""}`);
      } else if (user.name) {
        setUserName(user.name);
      } else if (user.email) {
        setUserName(user.email.split("@")[0]);
      }

      // Set profile image if available
      if (user.image) {
        console.log("Found profile image:", user.image); // Debug log
        setProfileImage(user.image);
      } else {
        console.log("No profile image found in user object"); // Debug log
        setProfileImage(null);
      }
    } else {
      console.log("No user in context"); // Debug log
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
          console.log("Company data loaded:", company.name, company.image);
        }
      } catch (err) {
        console.error("Failed to fetch company:", err);
        setCompanyName("builderSync");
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

  // Handle logout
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

  // Handle image loading error
  const handleImageError = () => {
    console.log("Image failed to load, falling back to initials"); // Debug log
    setProfileImage(null);
  };

  // Handle company image loading error
  const handleCompanyImageError = () => {
    console.log("Company image failed to load, falling back to initials"); // Debug log
    setCompanyImage(null);
  };

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-[#1A1A1A] p-6 flex flex-col z-50 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="flex items-center mb-8">
          {companyImage ? (
            <img
              src={companyImage}
              alt={companyName}
              className="w-8 h-8 rounded-md object-cover mr-3"
              onError={handleCompanyImageError}
            />
          ) : (
            <div className="w-8 h-8 rounded-md bg-[#444444] flex items-center justify-center text-sm font-semibold text-builderSync-text mr-3">
              BV
            </div>
          )}
          <h1 className="text-2xl font-bold text-builderSync-text truncate">
            {companyName || "builderSync"}
          </h1>
          <button
            className="md:hidden text-builderSync-accent hover:text-builderSync-text ml-auto"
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
        <nav className="flex-1" aria-label="Main navigation">
          {navLinks.map((link, index) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 py-2 px-4 rounded-md mb-2 font-semibold transition animate-slide-in ${
                  location.pathname.startsWith(link.to)
                    ? "text-builderSync-text bg-builderSync-accent/20"
                    : "text-builderSync-accent hover:text-builderSync-text hover:bg-[#2A2A2A]"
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
            className="flex items-center gap-2 w-full py-2 px-4 text-builderSync-accent rounded-md font-semibold hover:bg-[#2A2A2A] hover:text-builderSync-text transition animate-slide-in"
            aria-label={`User menu for ${userName}`}
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt={`${userName}'s profile`}
                className="w-8 h-8 rounded-md object-cover" // Square with slightly rounded corners
                onError={handleImageError}
              />
            ) : (
              <div className="w-8 h-8 rounded-md bg-[#444444] flex items-center justify-center text-sm font-semibold text-builderSync-text">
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
                className="block px-4 py-2 text-builderSync-accent hover:bg-[#3A3A3A] hover:text-builderSync-text transition"
                onClick={() => {
                  setIsPopoverOpen(false);
                  setIsSidebarOpen(false);
                }}
              >
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-builderSync-accent hover:bg-[#3A3A3A] hover:text-builderSync-text transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      {!isSidebarOpen && (
        <button
          className="fixed top-4 left-4 md:hidden z-30 text-builderSync-accent hover:text-builderSync-text"
          onClick={() => setIsSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <svg
            className="w-8 h-8"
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

export default ProjectSidebar;
