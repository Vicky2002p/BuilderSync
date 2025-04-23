import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getProjects,
  getCompany,
  createProject,
  deleteProject,
  updateProject,
} from "../../utils/api";
import ProjectModal from "./ProjectModal";

const Projects = () => {
  const [company, setCompany] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const hasFetched = useRef(false);
  const menuRef = useRef({});

  const fetchData = useCallback(async () => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    setIsLoading(true);
    try {
      const [companyData, projectsData] = await Promise.all([
        getCompany(),
        getProjects(),
      ]);
      setCompany(companyData);
      setProjects(projectsData || []);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message);
      toast.error("Failed to fetch data: " + err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (location.pathname === "/projects/new" && company) {
      setIsModalOpen(true);
    }
  }, [location, company]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuOpenId && !menuRef.current[menuOpenId]?.contains(event.target)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpenId]);

  const handleProjectSubmit = async (data) => {
    if (!company || !company.id) {
      toast.error("Please create a valid company first");
      navigate("/company");
      throw new Error("No valid company found");
    }
    try {
      if (editingProject) {
        const updatedProject = {
          ...data,
          company_id: company.id,
          id: editingProject.id,
        };
        const result = await updateProject(updatedProject);
        setProjects(projects.map((p) => (p.id === result.id ? result : p)));
        toast.success("Project updated successfully!");
        return result; // Return the updated project
      } else {
        const newProject = { ...data, company_id: company.id };
        const createdProject = await createProject(newProject);
        setProjects([...projects, createdProject]);
        toast.success("Project created successfully!");
        return createdProject; // Return the created project
      }
    } catch (err) {
      console.error(
        `Failed to ${editingProject ? "update" : "create"} project:`,
        err
      );
      const errorMessage = err.message || "Unknown error occurred";
      toast.error(
        `Failed to ${
          editingProject ? "update" : "create"
        } project: ${errorMessage}`
      );
      throw err; // Re-throw to let ProjectModal handle the error
    } finally {
      setIsModalOpen(false);
      setEditingProject(null);
      if (location.pathname === "/projects/new") navigate("/projects");
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingProject(null);
    if (location.pathname === "/projects/new") navigate("/projects");
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setIsModalOpen(true);
    setMenuOpenId(null);
  };

  const handleDelete = async (projectId) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await deleteProject(projectId);
        setProjects(projects.filter((p) => p.id !== projectId));
        toast.success("Project deleted successfully!");
      } catch (err) {
        toast.error("Failed to delete project: " + err.message);
      }
    }
    setMenuOpenId(null);
  };

  const handleCardClick = (projectId, event) => {
    if (
      event.target.closest("button") ||
      event.target.closest("svg") ||
      menuRef.current[projectId]?.contains(event.target)
    ) {
      return;
    }
    navigate(`/dashboard/${projectId}/build-progress`);
  };

  if (isLoading)
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center">
        Loading...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center">
        Error: {error}
      </div>
    );
  if (!company) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter relative">
        <main className="p-8 md:ml-64 relative bg-builderSync-dark">
          <div className="absolute inset-0 opacity-10 pointer-events-none z-0">
            <svg className="w-full h-full">
              <defs>
                <pattern
                  id="grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="#444444"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          <section className="py-12 relative z-10 text-center">
            <h2 className="text-4xl font-bold text-builderSync-text animate-fade-in mb-8">
              No Company Found
            </h2>
            <p className="text-builderSync-accent mb-6 animate-fade-in">
              Please create a company before managing projects.
            </p>
            <button
              onClick={() => navigate("/company")}
              className="inline-block bg-builderSync-accent text-[#121212] px-8 py-3 rounded-md font-semibold hover:bg-builderSync-hover transition flex items-center gap-2 mx-auto animate-slide-in"
              aria-label="Create Company"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Company
            </button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter relative">
      <main className="p-8 md:ml-64 relative bg-builderSync-dark">
        <div className="absolute inset-0 opacity-10 pointer-events-none z-0">
          <svg className="w-full h-full">
            <defs>
              <pattern
                id="grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <section className="py-12 relative z-10">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-4xl font-bold text-builderSync-text animate-fade-in">
              Your Projects
            </h2>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-builderSync-accent text-[#121212] px-8 py-3 rounded-md font-semibold hover:bg-builderSync-hover transition flex items-center gap-2 animate-slide-in"
              aria-label="Create New Project"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              New Project
            </button>
          </div>
          {projects.length === 0 ? (
            <div className="text-center text-builderSync-accent animate-fade-in">
              No projects yet. Start by creating one!
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <div
                  key={project.id}
                  onClick={(e) => handleCardClick(project.id, e)}
                  className="bg-builderSync-card rounded-2xl border border-builderSync-border shadow-lg hover:shadow-xl hover:border-builderSync-accent hover:scale-105 transition-transform duration-300 cursor-pointer relative overflow-hidden animate-slide-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-full h-48 bg-gradient-to-br from-[#2A2A2A] to-[#3A3A3A] rounded-t-2xl flex items-center justify-center relative">
                    {project.model3durl ? (
                      <div className="flex flex-col items-center">
                        <svg
                          className="w-16 h-16 text-builderSync-accent"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M7 7l5-5 5 5M7 17l5 5 5-5M12 2v20"
                          />
                        </svg>
                        <span className="text-builderSync-accent text-sm mt-2">
                          3D Model Available
                        </span>
                      </div>
                    ) : (
                      <svg
                        className="w-16 h-16 text-builderSync-accent opacity-50"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4 16l4-4 4 4 4-4 4 4"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-builderSync-text mb-3">
                      {project.name}
                    </h3>
                    <p className="text-builderSync-accent text-sm mb-2">
                      {project.city && project.country
                        ? `${project.city}, ${project.country}`
                        : project.city ||
                          project.country ||
                          "No address provided"}
                    </p>
                    <p className="text-builderSync-accent text-sm mb-2">
                      Category:{" "}
                      {categoryMap[project.category] || categoryMap.UNKNOWN}
                    </p>
                    {project.category === "CNST" && project.floors && (
                      <p className="text-builderSync-accent text-sm mb-2">
                        Floors: {project.floors}
                      </p>
                    )}
                    <p className="text-builderSync-accent text-xs">
                      Last Updated: {project.created_at.split("T")[0]}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpenId(
                        menuOpenId === project.id ? null : project.id
                      );
                    }}
                    className="absolute top-4 right-4 text-builderSync-text hover:text-builderSync-accent z-10"
                    aria-label="Project options"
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
                        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                      />
                    </svg>
                  </button>
                  {menuOpenId === project.id && (
                    <div
                      ref={(el) => (menuRef.current[project.id] = el)}
                      className="absolute top-12 right-4 bg-builderSync-dark border border-builderSync-border rounded-md shadow-lg z-20"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(project);
                        }}
                        className="block w-full text-left px-4 py-2 text-builderSync-text hover:bg-builderSync-hover hover:text-builderSync-accent"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(project.id);
                        }}
                        className="block w-full text-left px-4 py-2 text-builderSync-text hover:bg-builderSync-hover hover:text-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      {isModalOpen && (
        <ProjectModal
          onSubmit={handleProjectSubmit}
          onClose={handleModalClose}
          project={editingProject}
        />
      )}
    </div>
  );
};

const categoryMap = {
  CNST: "Construction",
  GD: "Goods",
  SRV: "Services",
  SRVTGD: "Services Related to Goods",
  UNKNOWN: "Unknown",
};

export default Projects;
