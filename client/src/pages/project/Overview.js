import { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import Chart from "chart.js/auto";

// Dummy data for multiple projects
const DUMMY_PROJECTS = [
  {
    id: "1",
    name: "Skyline Towers",
    status: "Ongoing",
    totalRevenue: 2500000,
    pendingRevenue: 1000000,
    budget: { total: 5000000, spent: 3500000 },
    totalFloors: 20,
    floorsCompleted: 15,
    totalApartments: 80,
    apartmentsSold: 50,
  },
  {
    id: "2",
    name: "Riverfront Residences",
    status: "Completed",
    totalRevenue: 4000000,
    pendingRevenue: 0,
    budget: { total: 6000000, spent: 5800000 },
    totalFloors: 15,
    floorsCompleted: 15,
    totalApartments: 60,
    apartmentsSold: 60,
  },
  {
    id: "3",
    name: "Urban Heights",
    status: "Ongoing",
    totalRevenue: 1500000,
    pendingRevenue: 800000,
    budget: { total: 3000000, spent: 2000000 },
    totalFloors: 10,
    floorsCompleted: 6,
    totalApartments: 40,
    apartmentsSold: 25,
  },
];

const Overview = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const investmentsChartRef = useRef(null);
  const profitsChartRef = useRef(null);

  // Calculate aggregate metrics
  const totalRevenue = projects.reduce((sum, p) => sum + p.totalRevenue, 0);
  const totalPendingRevenue = projects.reduce(
    (sum, p) => sum + p.pendingRevenue,
    0
  );
  const totalBudget = projects.reduce((sum, p) => sum + p.budget.total, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.budget.spent, 0);
  const projectCount = projects.length;

  // Simulate fetching projects data
  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setProjects(DUMMY_PROJECTS);
    } catch (err) {
      console.error("Error fetching projects data:", err);
      toast.error("Failed to load projects data.");
      setProjects(DUMMY_PROJECTS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize Chart.js for bar charts
  useEffect(() => {
    if (projects.length > 0 && !isLoading) {
      // Destroy existing charts if they exist
      if (investmentsChartRef.current) {
        investmentsChartRef.current.destroy();
        investmentsChartRef.current = null;
      }
      if (profitsChartRef.current) {
        profitsChartRef.current.destroy();
        profitsChartRef.current = null;
      }

      // Investments Chart
      const investmentsCtx = document
        .getElementById("investmentsChart")
        ?.getContext("2d");
      if (investmentsCtx) {
        investmentsChartRef.current = new Chart(investmentsCtx, {
          type: "bar",
          data: {
            labels: ["Investments"],
            datasets: [
              {
                label: "Total Budget",
                data: [totalBudget],
                backgroundColor: "#6B7280",
                borderRadius: 4,
                barPercentage: 0.4,
              },
              {
                label: "Spent",
                data: [totalSpent],
                backgroundColor: "#FFD700",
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

      // Profits Chart
      const profitsCtx = document
        .getElementById("profitsChart")
        ?.getContext("2d");
      if (profitsCtx) {
        profitsChartRef.current = new Chart(profitsCtx, {
          type: "bar",
          data: {
            labels: ["Profits"],
            datasets: [
              {
                label: "Total Revenue",
                data: [totalRevenue],
                backgroundColor: "#FFD700",
                borderRadius: 4,
                barPercentage: 0.4,
              },
              {
                label: "Pending Revenue",
                data: [totalPendingRevenue],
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
      if (investmentsChartRef.current) {
        investmentsChartRef.current.destroy();
        investmentsChartRef.current = null;
      }
      if (profitsChartRef.current) {
        profitsChartRef.current.destroy();
        profitsChartRef.current = null;
      }
    };
  }, [projects, isLoading]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Simulate export functionality
  const handleExport = () => {
    toast.success("Exporting overview metrics as PDF...");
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
        <h1 className="text-4xl font-extrabold">Projects Overview</h1>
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

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Total revenue from all projects"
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
                ${totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Total investments across all projects"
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <div>
              <h3 className="text-lg font-semibold">Total Investments</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                ${totalBudget.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        <div
          className="relative bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md"
          title="Total number of projects"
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
              <h3 className="text-lg font-semibold">Number of Projects</h3>
              <p className="text-3xl font-extrabold text-builderSync-accent mt-2">
                {projectCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 mb-8 shadow-md">
        <h2 className="text-2xl font-extrabold mb-6">Financial Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-2">Investments</h3>
            <div style={{ height: "250px" }}>
              <canvas id="investmentsChart"></canvas>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Profits</h3>
            <div style={{ height: "250px" }}>
              <canvas id="profitsChart"></canvas>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Overview */}
      <div className="bg-gradient-to-br from-[#252525] to-[#2a2a2a] rounded-xl border border-builderSync-border p-6 shadow-md">
        <h2 className="text-2xl font-extrabold mb-6">
          Projects Progress & Sales
        </h2>
        {projects.length === 0 ? (
          <p className="text-builderSync-text/70 italic">
            No projects available.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const progress = Math.round(
                (project.floorsCompleted / project.totalFloors) * 100
              );
              return (
                <div
                  key={project.id}
                  className="bg-[#2e2e2e] rounded-lg p-4 shadow-sm subtle-hover"
                >
                  <div className="flex items-center gap-3 mb-4">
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h-2m-6 0H3m6-17V3m6 0v2"
                      />
                    </svg>
                    <div>
                      <h3 className="text-lg font-semibold">{project.name}</h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          project.status === "Ongoing"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : "bg-green-500/20 text-green-500"
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-builderSync-text/70 mb-1">
                      Progress
                    </p>
                    <div className="w-full bg-[#333333] rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-builderSync-accent to-[#FFD700] h-3 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <p className="text-sm mt-1 font-semibold">
                      {progress}% Complete
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-builderSync-text/70 mb-1">
                      Sales
                    </p>
                    <p className="text-base font-semibold">
                      {project.apartmentsSold} / {project.totalApartments}{" "}
                      Apartments Sold
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Overview;
