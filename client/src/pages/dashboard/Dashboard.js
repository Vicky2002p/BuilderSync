import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Chart from "chart.js/auto";
import {
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  HomeIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon,
  UserGroupIcon,
  ArrowDownTrayIcon,
  FunnelIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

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
                borderRadius: 8,
                barPercentage: 0.5,
              },
              {
                label: "Pending Revenue / Total Budget",
                data: [project.pendingRevenue, project.budget.total],
                backgroundColor: "#6B7280",
                borderRadius: 8,
                barPercentage: 0.5,
              },
            ],
          },
          options: {
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: "USD",
                  color: "#FFD700",
                  font: { weight: "bold" },
                },
                ticks: {
                  callback: function (value) {
                    return "$" + value.toLocaleString();
                  },
                  color: "#D1D5DB",
                },
                grid: {
                  color: "#2A2A2A",
                },
              },
              x: {
                title: {
                  display: true,
                  text: "Category",
                  color: "#FFD700",
                  font: { weight: "bold" },
                },
                ticks: { color: "#D1D5DB" },
                grid: { display: false },
              },
            },
            plugins: {
              legend: {
                display: true,
                position: "top",
                labels: {
                  color: "#D1D5DB",
                  font: { size: 12 },
                  padding: 15,
                },
              },
              tooltip: {
                enabled: true,
                backgroundColor: "#1A1A1A",
                titleColor: "#FFD700",
                bodyColor: "#D1D5DB",
                borderColor: "#FFD700",
                borderWidth: 1,
                padding: 12,
                displayColors: true,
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
              duration: 1500,
              easing: "easeInOutQuart",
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
      toast.success("Export completed! 📄");
    }, 1500);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "In Progress":
      case "Ongoing":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "Pending":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark flex items-center justify-center md:ml-72">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-16 h-16 border-4 border-builderSync-accent/30 border-t-builderSync-accent rounded-full animate-spin" />
          <p className="text-builderSync-text/70 font-medium">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-builderSync-dark flex items-center justify-center md:ml-72 p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md animate-fade-in">
          <p className="text-red-400 text-center">Project not found.</p>
          <button
            onClick={() => navigate("/projects")}
            className="mt-4 w-full px-6 py-3 bg-builderSync-accent text-builderSync-dark rounded-lg font-semibold hover:bg-builderSync-hover transition-all duration-200"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter">
      <main className="relative p-6 md:p-8 md:ml-72 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-slide-in">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-2">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-builderSync-text mb-2">
                {project.name}
              </h1>
              <p className="text-builderSync-text/60">
                Project Dashboard & Analytics
              </p>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-semibold hover:shadow-lg hover:shadow-builderSync-accent/30 transition-all duration-200"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              Export Metrics
            </button>
          </div>
        </div>

        {/* Project Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Floors Completed */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-builderSync-accent/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <BuildingOfficeIcon className="w-6 h-6 text-builderSync-accent" />
              </div>
              <span className="text-xs text-builderSync-text/50 bg-builderSync-dark/50 px-2 py-1 rounded">
                Progress
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-2">
              Floors Completed
            </h3>
            <p className="text-3xl font-bold text-builderSync-text">
              {project.floorsCompleted}{" "}
              <span className="text-xl text-builderSync-text/50">
                / {project.totalFloors}
              </span>
            </p>
            <div className="mt-4 w-full bg-builderSync-dark rounded-full h-2">
              <div
                className="bg-gradient-to-r from-builderSync-accent to-builderSync-hover h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${
                    (project.floorsCompleted / project.totalFloors) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Total Revenue */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in animation-delay-100 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <CurrencyDollarIcon className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-xs text-builderSync-text/50 bg-builderSync-dark/50 px-2 py-1 rounded">
                Revenue
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-2">
              Total Revenue
            </h3>
            <p className="text-3xl font-bold text-green-400">
              ${project.totalRevenue.toLocaleString()}
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              {project.apartmentsSold} apartments sold
            </p>
          </div>

          {/* Pending Revenue */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in animation-delay-200 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <ClockIcon className="w-6 h-6 text-yellow-400" />
              </div>
              <span className="text-xs text-builderSync-text/50 bg-builderSync-dark/50 px-2 py-1 rounded">
                Pending
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-2">
              Pending Revenue
            </h3>
            <p className="text-3xl font-bold text-yellow-400">
              ${project.pendingRevenue.toLocaleString()}
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              {project.totalApartments - project.apartmentsSold} apartments
              remaining
            </p>
          </div>

          {/* Apartments Sold */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in animation-delay-300 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <HomeIcon className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-xs text-builderSync-text/50 bg-builderSync-dark/50 px-2 py-1 rounded">
                Sales
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-2">
              Apartments Sold
            </h3>
            <p className="text-3xl font-bold text-builderSync-text">
              {project.apartmentsSold}{" "}
              <span className="text-xl text-builderSync-text/50">
                / {project.totalApartments}
              </span>
            </p>
            <div className="mt-4 w-full bg-builderSync-dark rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${
                    (project.apartmentsSold / project.totalApartments) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Apartments Pending */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in animation-delay-400 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <HomeIcon className="w-6 h-6 text-orange-400" />
              </div>
              <span className="text-xs text-builderSync-text/50 bg-builderSync-dark/50 px-2 py-1 rounded">
                Available
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-2">
              Apartments Pending
            </h3>
            <p className="text-3xl font-bold text-orange-400">
              {project.totalApartments - project.apartmentsSold}
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              {Math.round(
                ((project.totalApartments - project.apartmentsSold) /
                  project.totalApartments) *
                  100
              )}
              % availability
            </p>
          </div>

          {/* Documents Uploaded */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in animation-delay-500 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <DocumentTextIcon className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-xs text-builderSync-text/50 bg-builderSync-dark/50 px-2 py-1 rounded">
                Documents
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-2">
              Documents Uploaded
            </h3>
            <p className="text-3xl font-bold text-purple-400">
              {project.documentsUploaded}
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              {project.pendingDocuments.length} pending
            </p>
          </div>
        </div>

        {/* Financial Overview Chart */}
        <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 md:p-8 mb-8 animate-slide-in animation-delay-100 hover:border-builderSync-accent/50 transition-all duration-300">
          <div className="flex items-center gap-3 mb-6">
            <CurrencyDollarIcon className="w-6 h-6 text-builderSync-accent" />
            <h2 className="text-2xl font-bold text-builderSync-text">
              Financial Overview
            </h2>
          </div>
          <div style={{ height: "300px" }}>
            <canvas id="financialChart"></canvas>
          </div>
        </div>

        {/* Project Progress and Budget */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Project Progress */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 animate-slide-in animation-delay-200 hover:border-builderSync-accent/50 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <BuildingOfficeIcon className="w-6 h-6 text-builderSync-accent" />
              <h2 className="text-2xl font-bold text-builderSync-text">
                Project Progress
              </h2>
            </div>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-builderSync-text/70">
                    Status
                  </p>
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${getStatusColor(
                      project.status
                    )}`}
                  >
                    {project.status}
                  </span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-builderSync-text/70">
                    Overall Progress
                  </p>
                  <span className="text-2xl font-bold text-builderSync-accent">
                    {progress}%
                  </span>
                </div>
                <div className="w-full bg-builderSync-dark rounded-full h-4 relative overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-builderSync-accent to-builderSync-hover h-4 rounded-full transition-all duration-1000 relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                  </div>
                </div>
                <p className="text-xs text-builderSync-text/50 mt-2">
                  {project.floorsCompleted} of {project.totalFloors} floors
                  completed
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-builderSync-border">
                <div className="text-center p-3 bg-builderSync-dark/50 rounded-lg">
                  <p className="text-xs text-builderSync-text/60 mb-1">City</p>
                  <p className="text-sm font-bold text-builderSync-text">
                    {project.city}
                  </p>
                </div>
                <div className="text-center p-3 bg-builderSync-dark/50 rounded-lg">
                  <p className="text-xs text-builderSync-text/60 mb-1">
                    Category
                  </p>
                  <p className="text-sm font-bold text-builderSync-text">
                    {project.category}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Overview */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 animate-slide-in animation-delay-300 hover:border-builderSync-accent/50 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <CurrencyDollarIcon className="w-6 h-6 text-builderSync-accent" />
              <h2 className="text-2xl font-bold text-builderSync-text">
                Budget Overview
              </h2>
            </div>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-builderSync-dark/50 rounded-lg">
                <div>
                  <p className="text-sm text-builderSync-text/70 mb-1">
                    Total Budget
                  </p>
                  <p className="text-2xl font-bold text-builderSync-accent">
                    ${project.budget.total.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-builderSync-accent/20 rounded-lg">
                  <CurrencyDollarIcon className="w-8 h-8 text-builderSync-accent" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-builderSync-text/70">
                    Budget Spent
                  </p>
                  <span
                    className={`text-2xl font-bold ${
                      budgetSpentPercentage > 80
                        ? "text-red-400"
                        : budgetSpentPercentage > 60
                        ? "text-yellow-400"
                        : "text-green-400"
                    }`}
                  >
                    {budgetSpentPercentage}%
                  </span>
                </div>
                <div className="w-full bg-builderSync-dark rounded-full h-4 relative overflow-hidden">
                  <div
                    className={`h-4 rounded-full transition-all duration-1000 ${
                      budgetSpentPercentage > 80
                        ? "bg-gradient-to-r from-red-500 to-red-600"
                        : budgetSpentPercentage > 60
                        ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                        : "bg-gradient-to-r from-green-500 to-green-600"
                    }`}
                    style={{ width: `${budgetSpentPercentage}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-builderSync-text/50">
                  <span>${project.budget.spent.toLocaleString()} spent</span>
                  <span>
                    $
                    {(
                      project.budget.total - project.budget.spent
                    ).toLocaleString()}{" "}
                    remaining
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Construction Milestones */}
        <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 md:p-8 mb-8 animate-slide-in animation-delay-400 hover:border-builderSync-accent/50 transition-all duration-300">
          <div className="flex items-center gap-3 mb-6">
            <CheckCircleIcon className="w-6 h-6 text-builderSync-accent" />
            <h2 className="text-2xl font-bold text-builderSync-text">
              Construction Milestones
            </h2>
          </div>
          {project.milestones.length === 0 ? (
            <div className="text-center py-8">
              <ExclamationCircleIcon className="w-12 h-12 text-builderSync-text/30 mx-auto mb-3" />
              <p className="text-builderSync-text/60">
                No milestones available.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.milestones.map((milestone, index) => (
                <div
                  key={milestone.id}
                  className="bg-builderSync-dark/50 border border-builderSync-border rounded-xl p-5 hover:border-builderSync-accent hover:shadow-lg transition-all duration-300 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className={`p-2 rounded-lg ${
                        milestone.status === "Completed"
                          ? "bg-green-500/20"
                          : milestone.status === "In Progress"
                          ? "bg-yellow-500/20"
                          : "bg-gray-500/20"
                      }`}
                    >
                      {milestone.status === "Completed" ? (
                        <CheckCircleIcon
                          className={`w-5 h-5 ${
                            milestone.status === "Completed"
                              ? "text-green-400"
                              : milestone.status === "In Progress"
                              ? "text-yellow-400"
                              : "text-gray-400"
                          }`}
                        />
                      ) : (
                        <ClockIcon
                          className={`w-5 h-5 ${
                            milestone.status === "Completed"
                              ? "text-green-400"
                              : milestone.status === "In Progress"
                              ? "text-yellow-400"
                              : "text-gray-400"
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-bold border ${getStatusColor(
                        milestone.status
                      )}`}
                    >
                      {milestone.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-builderSync-text mb-2 group-hover:text-builderSync-accent transition-colors duration-200">
                    {milestone.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-builderSync-text/60">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>{milestone.date}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activities */}
        <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 md:p-8 mb-8 animate-slide-in animation-delay-500 hover:border-builderSync-accent/50 transition-all duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <ClockIcon className="w-6 h-6 text-builderSync-accent" />
              <h2 className="text-2xl font-bold text-builderSync-text">
                Recent Activities
              </h2>
            </div>
            <div className="relative">
              <select
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
                className="appearance-none bg-builderSync-dark border border-builderSync-border text-builderSync-text rounded-lg px-4 py-2 pr-10 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200 cursor-pointer"
              >
                <option value="All">All Activities</option>
                <option value="Construction">Construction</option>
                <option value="Delay">Delays</option>
              </select>
              <FunnelIcon className="w-5 h-5 text-builderSync-accent absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-8">
              <ExclamationCircleIcon className="w-12 h-12 text-builderSync-text/30 mx-auto mb-3" />
              <p className="text-builderSync-text/60">
                No activities match the selected filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.map((activity, index) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 bg-builderSync-dark/50 border border-builderSync-border rounded-xl hover:border-builderSync-accent hover:bg-builderSync-dark/70 transition-all duration-300 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div
                    className={`p-2 rounded-lg flex-shrink-0 ${
                      activity.type === "Construction"
                        ? "bg-green-500/20"
                        : "bg-red-500/20"
                    }`}
                  >
                    {activity.type === "Construction" ? (
                      <CheckCircleIcon
                        className={`w-5 h-5 ${
                          activity.type === "Construction"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      />
                    ) : (
                      <ExclamationCircleIcon
                        className={`w-5 h-5 ${
                          activity.type === "Construction"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          activity.type === "Construction"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {activity.type}
                      </span>
                      <span className="text-xs text-builderSync-text/50">
                        {activity.date}
                      </span>
                    </div>
                    <p className="text-sm text-builderSync-text group-hover:text-builderSync-accent transition-colors duration-200">
                      {activity.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team Contacts and Pending Documents */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Team Contacts */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 animate-slide-in animation-delay-600 hover:border-builderSync-accent/50 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <UserGroupIcon className="w-6 h-6 text-builderSync-accent" />
              <h2 className="text-2xl font-bold text-builderSync-text">
                Team Contacts
              </h2>
            </div>
            {project.team.length === 0 ? (
              <div className="text-center py-8">
                <UserGroupIcon className="w-12 h-12 text-builderSync-text/30 mx-auto mb-3" />
                <p className="text-builderSync-text/60">
                  No team members assigned.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {project.team.map((member, index) => (
                  <div
                    key={member.id}
                    className="bg-builderSync-dark/50 border border-builderSync-border rounded-xl p-4 hover:border-builderSync-accent hover:bg-builderSync-dark/70 transition-all duration-300 group"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-builderSync-accent/30 to-builderSync-hover/30 border border-builderSync-accent/30 flex items-center justify-center text-sm font-bold text-builderSync-accent flex-shrink-0">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-builderSync-text group-hover:text-builderSync-accent transition-colors duration-200">
                          {member.name}
                        </h3>
                        <p className="text-sm text-builderSync-text/60 mb-2">
                          {member.role}
                        </p>
                        <div className="space-y-1">
                          <a
                            href={`mailto:${member.email}`}
                            className="block text-xs text-builderSync-accent hover:underline truncate"
                          >
                            {member.email}
                          </a>
                          <a
                            href={`tel:${member.phone}`}
                            className="block text-xs text-builderSync-accent hover:underline"
                          >
                            {member.phone}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Documents */}
          <div className="bg-builderSync-card border border-builderSync-border rounded-xl p-6 animate-slide-in animation-delay-700 hover:border-builderSync-accent/50 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <DocumentTextIcon className="w-6 h-6 text-builderSync-accent" />
              <h2 className="text-2xl font-bold text-builderSync-text">
                Pending Documents
              </h2>
            </div>
            {project.pendingDocuments.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircleIcon className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <p className="text-builderSync-text/60">
                  All required documents uploaded.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {project.pendingDocuments.map((doc, index) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3 p-4 bg-builderSync-dark/50 border border-builderSync-border rounded-xl hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all duration-300 group"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="p-2 bg-yellow-500/20 rounded-lg group-hover:scale-110 transition-transform duration-300">
                      <DocumentTextIcon className="w-5 h-5 text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-builderSync-text group-hover:text-yellow-400 transition-colors duration-200">
                        {doc.name}
                      </h3>
                      <p className="text-xs text-builderSync-text/50">
                        Awaiting upload
                      </p>
                    </div>
                    <ExclamationCircleIcon className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
