import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Chart from "chart.js/auto";

// Dummy data for a single project
const DUMMY_PROJECT = {
  id: "1",
  name: "Skyline Towers",
  city: "Ahmedabad",
  status: "Ongoing",
  totalFloors: 20,
  floorsCompleted: 15,
  totalApartments: 80,
  apartmentsSold: 50,
  totalRevenue: 2500000,
  pendingRevenue: 1000000,
  pendingOrders: 3,
  budget: {
    total: 5000000,
    spent: 3500000,
  },
  documentsUploaded: 12,
  pendingDocuments: [
    { id: "d1", name: "Blueprints" },
    { id: "d2", name: "Permits" },
    { id: "d3", name: "Safety Reports" },
  ],
  category: "CNST",
  activities: [
    {
      id: "a1",
      description: "Concrete pouring for floor 16 completed",
      date: "2025-04-28",
      type: "Construction",
    },
    {
      id: "a2",
      description: "Steel beams delivery delayed by 2 days",
      date: "2025-04-27",
      type: "Delay",
    },
    {
      id: "a3",
      description: "Electrical wiring started for floor 14",
      date: "2025-04-26",
      type: "Construction",
    },
  ],
  milestones: [
    {
      id: "m1",
      name: "Foundation Completion",
      status: "Completed",
      date: "2024-12-15",
    },
    {
      id: "m2",
      name: "Structural Framework",
      status: "In Progress",
      date: "2025-05-30",
    },
    {
      id: "m3",
      name: "Exterior Finishing",
      status: "Pending",
      date: "2025-08-15",
    },
  ],
  team: [
    {
      id: "t1",
      name: "John Doe",
      role: "Project Manager",
      email: "john.doe@example.com",
      phone: "+1-555-123-4567",
    },
    {
      id: "t2",
      name: "Jane Smith",
      role: "Architect",
      email: "jane.smith@example.com",
      phone: "+1-555-987-6543",
    },
  ],
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activityFilter, setActivityFilter] = useState("All");
  const financialChartRef = useRef(null);

  // Calculate progress and budget metrics
  const progress = project
    ? Math.round((project.floorsCompleted / project.totalFloors) * 100)
    : 0;
  const budgetSpentPercentage = project
    ? Math.round((project.budget.spent / project.budget.total) * 100)
    : 0;

  // Filter activities
  const filteredActivities =
    activityFilter === "All"
      ? project?.activities || []
      : project?.activities.filter((a) => a.type === activityFilter) || [];

  // Simulate fetching project data
  const fetchProject = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (projectId === DUMMY_PROJECT.id) {
        setProject(DUMMY_PROJECT);
      } else {
        throw new Error("Project not found");
      }
    } catch (err) {
      console.error("Error fetching project data:", err);
      toast.error("Failed to load project data.");
      setProject(DUMMY_PROJECT);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Initialize Chart.js for financial overview chart
  useEffect(() => {
    if (project && !isLoading) {
      // Destroy existing chart if it exists
      if (financialChartRef.current) {
        financialChartRef.current.destroy();
        financialChartRef.current = null;
      }

      const financialCtx = document
        .getElementById("financialChart")
        ?.getContext("2d");
      if (financialCtx) {
        financialChartRef.current = new Chart(financialCtx, {
          type: "bar",
          data: {
            labels: ["Revenue", "Budget"],
            datasets: [
              {
                label: "Total Revenue / Spent",
                data: [project.totalRevenue, project.budget.spent],
                backgroundColor: "#FFD700",
                borderRadius: 4,
                barPercentage: 0.4,
              },
              {
                label: "Pending Revenue / Total Budget",
                data: [project.pendingRevenue, project.budget.total],
                backgroundColor: "#6B7280",
                borderRadius: 4,
                barPercentage: 0.4,
              },
            ],
          },
          options: {
            scales: {
              y: {
                beginAtZero: true,
                title: { display: true, text: "USD", color: "#D1D5DB" },
                ticks: {
                  callback: function (value) {
                    return "$" + value.toLocaleString();
                  },
                  color: "#D1D5DB",
                },
                grid: {
                  color: "#374151",
                },
              },
              x: {
                title: { display: true, text: "Category", color: "#D1D5DB" },
                ticks: { color: "#D1D5DB" },
                grid: { display: false },
              },
            },
            plugins: {
              legend: {
                display: true,
                position: "top",
                labels: { color: "#D1D5DB" },
              },
              tooltip: {
                enabled: true,
                callbacks: {
                  label: function (context) {
                    return `${
                      context.dataset.label
                    }: $${context.raw.toLocaleString()}`;
                  },
                },
              },
            },
            animation: {
              duration: 1200,
              easing: "easeOutBounce",
            },
            responsive: true,
            maintainAspectRatio: false,
          },
        });
      }
    }

    // Cleanup on unmount
    return () => {
      if (financialChartRef.current) {
        financialChartRef.current.destroy();
        financialChartRef.current = null;
      }
    };
  }, [project, isLoading]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // Simulate export functionality
  const handleExport = () => {
    toast.success("Exporting project metrics as PDF...");
    setTimeout(() => {
      toast.success("Export completed!");
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center md:ml-64">
        <svg
          className="animate-spin h-8 w-8 text-builderSync-accent"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter md:ml-64 p-6">
        <p>Project not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter md:ml-64 p-6">
      <style>
        {`
          .subtle-hover {
            position: relative;
            transition: background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1), color 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            border: 1px solid transparent;
          }
          .subtle-hover:hover {
            background-color: #343434;
            color: #F3F4F6;
            border-color: #FFD700;
          }
        `}
      </style>

      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold">{project.name} Dashboard</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={handleExport}
            className="bg-builderSync-accent text-[#121212] px-4 py-2 rounded-md font-semibold hover:bg-builderSync-hover transition-colors duration-300"
          >
            Export Metrics
          </button>
          <button
            className="text-builderSync-text hover:text-builderSync-accent transition-colors duration-300"
            aria-label="User profile"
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Project Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Number of floors completed out of total planned"
        >
          <div className="flex items-center gap-4">
            <svg
              className="w-10 h-10 text-builderSync-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h-2m-6 0H3m6-17V3m6 0v2"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Floors Completed</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                {project.floorsCompleted} / {project.totalFloors}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Total revenue from sold apartments"
        >
          <div className="flex items-center gap-4">
            <svg
              className="w-10 h-10 text-builderSync-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Total Revenue</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                ${project.totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Revenue from unsold or pending apartments"
        >
          <div className="flex items-center gap-4">
            <svg
              className="w-10 h-10 text-builderSync-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Pending Revenue</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                ${project.pendingRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Number of apartments sold out of total"
        >
          <div className="flex items-center gap-4">
            <svg
              className="w-10 h-10 text-builderSync-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Apartments Sold</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                {project.apartmentsSold} / {project.totalApartments}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Number of unsold apartments"
        >
          <div className="flex items-center gap-4">
            <svg
              className="w-10 h-10 text-builderSync-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Apartments Pending</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                {project.totalApartments - project.apartmentsSold}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Number of documents uploaded"
        >
          <div className="flex items-center gap-4">
            <svg
              className="w-10 h-10 text-builderSync-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01m-.01 4h.01"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Documents Uploaded</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                {project.documentsUploaded}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 mb-8 shadow-md">
        <h2 className="text-2xl font-extrabold mb-6">Financial Overview</h2>
        <div style={{ height: "250px" }}>
          <canvas id="financialChart"></canvas>
        </div>
      </div>

      {/* Project Progress and Budget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md">
          <h2 className="text-2xl font-extrabold mb-4">Project Progress</h2>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <p className="text-sm text-builderSync-text/70 mb-1">Status</p>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  project.status === "Ongoing"
                    ? "bg-yellow-500/20 text-yellow-500"
                    : "bg-green-500/20 text-green-500"
                }`}
              >
                {project.status}
              </span>
            </div>
            <div>
              <p className="text-sm text-builderSync-text/70 mb-1">Progress</p>
              <div className="w-full bg-[#2e2e2e] rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-builderSync-accent to-[#FFD700] h-4 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-sm mt-2 font-semibold">{progress}% Complete</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md">
          <h2 className="text-2xl font-extrabold mb-4">Budget Overview</h2>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <p className="text-sm text-builderSync-text/70 mb-1">
                Total Budget
              </p>
              <p className="text-2xl font-extrabold text-builderSync-accent">
                ${project.budget.total.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-builderSync-text/70 mb-1">Spent</p>
              <div className="w-full bg-[#2e2e2e] rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-builderSync-accent to-[#FF4500] h-4 rounded-full transition-all duration-500"
                  style={{ width: `${budgetSpentPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm mt-2 font-semibold">
                ${project.budget.spent.toLocaleString()} (
                {budgetSpentPercentage}%)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 mb-8 shadow-md">
        <h2 className="text-2xl font-extrabold mb-4">
          Construction Milestones
        </h2>
        {project.milestones.length === 0 ? (
          <p className="text-builderSync-text/70 italic">
            No milestones available.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.milestones.map((milestone) => (
              <div
                key={milestone.id}
                className="bg-[#2e2e2e] rounded-lg p-4 shadow-sm subtle-hover"
              >
                <div className="flex items-center gap-3 mb-2">
                  <svg
                    className={`w-6 h-6 ${
                      milestone.status === "Completed"
                        ? "text-green-500"
                        : milestone.status === "In Progress"
                        ? "text-yellow-500"
                        : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d={
                        milestone.status === "Completed"
                          ? "M5 13l4 4L19 7"
                          : "M12 4v16m8-8H4"
                      }
                    />
                  </svg>
                  <h3 className="text-lg font-semibold">{milestone.name}</h3>
                </div>
                <p className="text-sm text-builderSync-text/70">
                  Status: {milestone.status}
                </p>
                <p className="text-sm text-builderSync-text/70">
                  Date: {milestone.date}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activities */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 mb-8 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-extrabold">Recent Activities</h2>
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
            className="bg-[#2e2e2e] text-builderSync-text rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-builderSync-accent"
          >
            <option value="All">All</option>
            <option value="Construction">Construction</option>
            <option value="Delay">Delays</option>
          </select>
        </div>
        {filteredActivities.length === 0 ? (
          <p className="text-builderSync-text/70 italic">
            No activities match the selected filter.
          </p>
        ) : (
          <ul className="space-y-4">
            {filteredActivities.map((activity) => (
              <li
                key={activity.id}
                className="flex items-start gap-3 p-3 rounded-lg subtle-hover"
              >
                <svg
                  className="w-6 h-6 text-builderSync-accent mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="text-sm text-builderSync-text/70">
                    {activity.date} • {activity.type}
                  </p>
                  <p className="text-base font-medium">
                    {activity.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Team Contacts */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 mb-8 shadow-md">
        <h2 className="text-2xl font-extrabold mb-4">Team Contacts</h2>
        {project.team.length === 0 ? (
          <p className="text-builderSync-text/70 italic">
            No team members assigned.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {project.team.map((member) => (
              <div
                key={member.id}
                className="bg-[#2e2e2e] rounded-lg p-4 shadow-sm subtle-hover"
              >
                <h3 className="text-lg font-semibold">{member.name}</h3>
                <p className="text-sm text-builderSync-text/70">
                  {member.role}
                </p>
                <p className="text-sm text-builderSync-accent mt-2">
                  <a
                    href={`mailto:${member.email}`}
                    className="hover:underline"
                  >
                    {member.email}
                  </a>
                </p>
                <p className="text-sm text-builderSync-accent">
                  <a href={`tel:${member.phone}`} className="hover:underline">
                    {member.phone}
                  </a>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Documents */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md">
        <h2 className="text-2xl font-extrabold mb-4">Pending Documents</h2>
        {project.pendingDocuments.length === 0 ? (
          <p className="text-builderSync-text/70 italic">
            All required documents uploaded.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.pendingDocuments.map((doc) => (
              <div
                key={doc.id}
                className="bg-[#2e2e2e] rounded-lg p-4 shadow-sm subtle-hover"
              >
                <div className="flex items-center gap-3">
                  <svg
                    className="w-6 h-6 text-builderSync-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <h3 className="text-lg font-semibold">{doc.name}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
