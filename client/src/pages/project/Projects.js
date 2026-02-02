// src/pages/Projects/Projects.jsx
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
import {
  PlusIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  CubeIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  Squares2X2Icon,
  ListBulletIcon,
} from "@heroicons/react/24/outline";

const Projects = () => {
  const [company, setCompany] = useState(null);
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'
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
      const sortedProjects = (projectsData || []).sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );
      setProjects(sortedProjects);
      setFilteredProjects(sortedProjects);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message);
      toast.error("Failed to fetch data");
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

  // Filter and search
  useEffect(() => {
    let filtered = projects;

    // Filter by category
    if (filterCategory !== "all") {
      filtered = filtered.filter((p) => p.category === filterCategory);
    }

    // Search by name or location
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.city?.toLowerCase().includes(query) ||
          p.country?.toLowerCase().includes(query)
      );
    }

    setFilteredProjects(filtered);
  }, [projects, searchQuery, filterCategory]);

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
        toast.success("Project updated successfully! 🎉");
        return result;
      } else {
        const newProject = { ...data, company_id: company.id };
        const createdProject = await createProject(newProject);
        setProjects([createdProject, ...projects]);
        toast.success("Project created successfully! 🎉");
        return createdProject;
      }
    } catch (err) {
      console.error(
        `Failed to ${editingProject ? "update" : "create"} project:`,
        err
      );
      toast.error(`Failed to ${editingProject ? "update" : "create"} project`);
      throw err;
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
    if (
      window.confirm(
        "Are you sure you want to delete this project? This action cannot be undone."
      )
    ) {
      const loadingToast = toast.loading("Deleting project...");
      try {
        await deleteProject(projectId);
        setProjects(projects.filter((p) => p.id !== projectId));
        toast.dismiss(loadingToast);
        toast.success("Project deleted successfully");
      } catch (err) {
        toast.dismiss(loadingToast);
        toast.error("Failed to delete project");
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center md:ml-72">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-builderSync-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="text-builderSync-text/70 font-semibold">
            Loading projects...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center md:ml-72">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-red-400 font-semibold mb-4">Error: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-builderSync-accent text-builderSync-dark rounded-lg font-semibold hover:bg-builderSync-hover transition-colors duration-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter md:ml-72">
        <main className="p-6 md:p-8 relative">
          {/* Background grid */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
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
                    stroke="#ff7f50"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] text-center">
            <div className="w-24 h-24 bg-builderSync-accent/10 rounded-full flex items-center justify-center mb-6">
              <BuildingOfficeIcon className="w-12 h-12 text-builderSync-accent" />
            </div>
            <h2 className="text-4xl font-black text-builderSync-text mb-4 animate-slide-in">
              No Company Found
            </h2>
            <p className="text-builderSync-text/60 mb-8 max-w-md animate-slide-in [animation-delay:100ms]">
              Please create a company profile before managing projects. This
              helps us organize your work better.
            </p>
            <button
              onClick={() => navigate("/company")}
              className="px-8 py-4 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-bold hover:shadow-lg hover:shadow-builderSync-accent/50 transition-all duration-300 hover:scale-105 flex items-center gap-2 animate-slide-in [animation-delay:200ms]"
            >
              <BuildingOfficeIcon className="w-5 h-5" />
              Create Company
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter md:ml-72">
      <main className="p-6 md:p-8 relative">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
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
                  stroke="#ff7f50"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-8 animate-slide-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-black mb-2">
                  Your Projects
                </h1>
                <p className="text-builderSync-text/60">
                  {filteredProjects.length}{" "}
                  {filteredProjects.length === 1 ? "project" : "projects"} found
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-bold hover:shadow-lg hover:shadow-builderSync-accent/50 transition-all duration-300 hover:scale-105 flex items-center gap-2"
              >
                <PlusIcon className="w-5 h-5" />
                New Project
              </button>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              {/* Search */}
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-builderSync-text/50" />
                <input
                  type="text"
                  placeholder="Search projects by name or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-builderSync-card border-2 border-builderSync-border rounded-xl text-builderSync-text focus:outline-none focus:border-builderSync-accent transition-colors duration-300"
                />
              </div>

              {/* Category Filter */}
              <div className="relative">
                <FunnelIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-builderSync-text/50" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-builderSync-card border-2 border-builderSync-border rounded-xl text-builderSync-text focus:outline-none focus:border-builderSync-accent transition-colors duration-300 appearance-none cursor-pointer min-w-[200px]"
                >
                  <option value="all">All Categories</option>
                  <option value="CNST">Construction</option>
                  <option value="GD">Goods</option>
                  <option value="SRV">Services</option>
                  <option value="SRVTGD">Services Related to Goods</option>
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="flex gap-2 bg-builderSync-card border-2 border-builderSync-border rounded-xl p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-all duration-300 ${
                    viewMode === "grid"
                      ? "bg-builderSync-accent text-builderSync-dark"
                      : "text-builderSync-text/70 hover:text-builderSync-text"
                  }`}
                  aria-label="Grid view"
                >
                  <Squares2X2Icon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-all duration-300 ${
                    viewMode === "list"
                      ? "bg-builderSync-accent text-builderSync-dark"
                      : "text-builderSync-text/70 hover:text-builderSync-text"
                  }`}
                  aria-label="List view"
                >
                  <ListBulletIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Projects Grid/List */}
          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
              <div className="w-24 h-24 bg-builderSync-card rounded-full flex items-center justify-center mb-6">
                <BuildingOfficeIcon className="w-12 h-12 text-builderSync-text/30" />
              </div>
              <h3 className="text-2xl font-bold text-builderSync-text mb-3">
                {searchQuery || filterCategory !== "all"
                  ? "No projects found"
                  : "No projects yet"}
              </h3>
              <p className="text-builderSync-text/60 mb-6 text-center max-w-md">
                {searchQuery || filterCategory !== "all"
                  ? "Try adjusting your search or filters"
                  : "Start by creating your first project"}
              </p>
              {!searchQuery && filterCategory === "all" && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-6 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-bold hover:shadow-lg hover:shadow-builderSync-accent/50 transition-all duration-300 hover:scale-105 flex items-center gap-2"
                >
                  <PlusIcon className="w-5 h-5" />
                  Create First Project
                </button>
              )}
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProjects.map((project, index) => (
                <div
                  key={project.id}
                  onClick={(e) => handleCardClick(project.id, e)}
                  className="group relative bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border hover:border-builderSync-accent transition-all duration-300 hover:shadow-2xl hover:shadow-builderSync-accent/20 hover:-translate-y-2 cursor-pointer overflow-hidden animate-slide-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Project Image/Icon */}
                  <div className="relative w-full h-48 bg-gradient-to-br from-builderSync-accent/10 to-builderSync-hover/10 flex items-center justify-center">
                    {project.model3durl ? (
                      <div className="flex flex-col items-center">
                        <CubeIcon className="w-16 h-16 text-builderSync-accent group-hover:scale-110 transition-transform duration-300" />
                        <span className="text-builderSync-accent text-sm mt-2 font-semibold">
                          3D Model
                        </span>
                      </div>
                    ) : (
                      <BuildingOfficeIcon className="w-16 h-16 text-builderSync-text/30 group-hover:text-builderSync-accent group-hover:scale-110 transition-all duration-300" />
                    )}

                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 px-3 py-1 bg-builderSync-dark/80 backdrop-blur-sm border border-builderSync-border rounded-full text-xs font-semibold text-builderSync-accent">
                      {categoryMap[project.category] || "Unknown"}
                    </div>
                  </div>

                  {/* Project Info */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-builderSync-text mb-2 truncate group-hover:text-builderSync-accent transition-colors duration-300">
                      {project.name}
                    </h3>

                    {(project.city || project.country) && (
                      <p className="flex items-center gap-2 text-sm text-builderSync-text/60 mb-3">
                        <MapPinIcon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">
                          {project.city && project.country
                            ? `${project.city}, ${project.country}`
                            : project.city || project.country}
                        </span>
                      </p>
                    )}

                    {project.category === "CNST" && project.floors && (
                      <div className="flex items-center gap-2 text-sm text-builderSync-text/60 mb-3">
                        <BuildingOfficeIcon className="w-4 h-4" />
                        <span>{project.floors} floors</span>
                      </div>
                    )}

                    <p className="text-xs text-builderSync-text/40">
                      Created{" "}
                      {new Date(project.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions Menu */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpenId(
                        menuOpenId === project.id ? null : project.id
                      );
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-builderSync-dark/80 backdrop-blur-sm border border-builderSync-border hover:border-builderSync-accent flex items-center justify-center text-builderSync-text/70 hover:text-builderSync-accent transition-all duration-300 z-10"
                  >
                    <EllipsisVerticalIcon className="w-5 h-5" />
                  </button>

                  {menuOpenId === project.id && (
                    <div
                      ref={(el) => (menuRef.current[project.id] = el)}
                      className="absolute top-14 right-3 bg-builderSync-card border border-builderSync-border rounded-xl shadow-2xl z-20 overflow-hidden animate-slide-in"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(project);
                        }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-builderSync-text hover:bg-builderSync-accent hover:text-builderSync-dark transition-colors duration-200 group"
                      >
                        <PencilIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        Edit Project
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(project.id);
                        }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-builderSync-text hover:bg-red-500/20 hover:text-red-400 transition-colors duration-200 border-t border-builderSync-border group"
                      >
                        <TrashIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        Delete Project
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {filteredProjects.map((project, index) => (
                <div
                  key={project.id}
                  onClick={(e) => handleCardClick(project.id, e)}
                  className="group relative bg-gradient-to-r from-builderSync-card to-builderSync-dark rounded-xl border border-builderSync-border hover:border-builderSync-accent transition-all duration-300 hover:shadow-lg hover:shadow-builderSync-accent/20 cursor-pointer overflow-hidden animate-slide-in p-6"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="flex items-center gap-6">
                    {/* Icon */}
                    <div className="w-16 h-16 rounded-xl bg-builderSync-accent/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      {project.model3durl ? (
                        <CubeIcon className="w-8 h-8 text-builderSync-accent" />
                      ) : (
                        <BuildingOfficeIcon className="w-8 h-8 text-builderSync-text/50" />
                      )}
                    </div>

                    {/* Project Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-builderSync-text truncate group-hover:text-builderSync-accent transition-colors duration-300">
                          {project.name}
                        </h3>
                        <span className="px-3 py-1 bg-builderSync-accent/10 border border-builderSync-accent/30 rounded-full text-xs font-semibold text-builderSync-accent flex-shrink-0">
                          {categoryMap[project.category] || "Unknown"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-builderSync-text/60">
                        {(project.city || project.country) && (
                          <span className="flex items-center gap-2">
                            <MapPinIcon className="w-4 h-4" />
                            {project.city && project.country
                              ? `${project.city}, ${project.country}`
                              : project.city || project.country}
                          </span>
                        )}

                        {project.category === "CNST" && project.floors && (
                          <span className="flex items-center gap-2">
                            <BuildingOfficeIcon className="w-4 h-4" />
                            {project.floors} floors
                          </span>
                        )}

                        <span className="text-builderSync-text/40">
                          • Created{" "}
                          {new Date(project.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Actions Menu */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpenId(
                          menuOpenId === project.id ? null : project.id
                        );
                      }}
                      className="w-10 h-10 rounded-lg bg-builderSync-dark border border-builderSync-border hover:border-builderSync-accent flex items-center justify-center text-builderSync-text/70 hover:text-builderSync-accent transition-all duration-300 flex-shrink-0"
                    >
                      <EllipsisVerticalIcon className="w-5 h-5" />
                    </button>

                    {menuOpenId === project.id && (
                      <div
                        ref={(el) => (menuRef.current[project.id] = el)}
                        className="absolute top-20 right-6 bg-builderSync-card border border-builderSync-border rounded-xl shadow-2xl z-20 overflow-hidden animate-slide-in"
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(project);
                          }}
                          className="flex items-center gap-3 w-full px-4 py-3 text-builderSync-text hover:bg-builderSync-accent hover:text-builderSync-dark transition-colors duration-200 group"
                        >
                          <PencilIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                          Edit Project
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(project.id);
                          }}
                          className="flex items-center gap-3 w-full px-4 py-3 text-builderSync-text hover:bg-red-500/20 hover:text-red-400 transition-colors duration-200 border-t border-builderSync-border group"
                        >
                          <TrashIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                          Delete Project
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Project Modal */}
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
