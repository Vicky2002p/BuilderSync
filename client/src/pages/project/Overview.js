// src/pages/Overview/Overview.jsx
import { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import Chart from "chart.js/auto";
import {
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  DocumentArrowDownIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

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
    startDate: "2023-01-15",
    endDate: "2024-12-31",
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
    startDate: "2022-03-01",
    endDate: "2023-11-30",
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
    startDate: "2023-06-01",
    endDate: "2024-08-31",
  },
];

const Overview = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState("all");
  const [timeRange, setTimeRange] = useState("all");
  const investmentsChartRef = useRef(null);
  const profitsChartRef = useRef(null);
  const chartInstancesRef = useRef({ investments: null, profits: null });

  // Calculate aggregate metrics
  const totalRevenue = projects.reduce((sum, p) => sum + p.totalRevenue, 0);
  const totalPendingRevenue = projects.reduce(
    (sum, p) => sum + p.pendingRevenue,
    0
  );
  const totalBudget = projects.reduce((sum, p) => sum + p.budget.total, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.budget.spent, 0);
  const projectCount = projects.length;
  const ongoingProjects = projects.filter((p) => p.status === "Ongoing").length;
  const completedProjects = projects.filter((p) => p.status === "Completed")
    .length;
  const totalProfit = totalRevenue - totalSpent;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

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

  // Initialize Chart.js charts
  useEffect(() => {
    if (projects.length > 0 && !isLoading) {
      // Destroy existing charts
      if (chartInstancesRef.current.investments) {
        chartInstancesRef.current.investments.destroy();
      }
      if (chartInstancesRef.current.profits) {
        chartInstancesRef.current.profits.destroy();
      }

      // Investments Chart
      const investmentsCtx = investmentsChartRef.current?.getContext("2d");
      if (investmentsCtx) {
        chartInstancesRef.current.investments = new Chart(investmentsCtx, {
          type: "bar",
          data: {
            labels: ["Investments"],
            datasets: [
              {
                label: "Total Budget",
                data: [totalBudget],
                backgroundColor: "rgba(160, 160, 160, 0.8)",
                borderColor: "#A0A0A0",
                borderWidth: 2,
                borderRadius: 8,
                barPercentage: 0.5,
              },
              {
                label: "Spent",
                data: [totalSpent],
                backgroundColor: "rgba(255, 127, 80, 0.8)",
                borderColor: "#ff7f50",
                borderWidth: 2,
                borderRadius: 8,
                barPercentage: 0.5,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: "Amount (USD)",
                  color: "#E0E0E0",
                  font: { size: 12, weight: "bold" },
                },
                ticks: {
                  callback: function (value) {
                    return "$" + (value / 1000000).toFixed(1) + "M";
                  },
                  color: "#A0A0A0",
                  font: { size: 11 },
                },
                grid: {
                  color: "rgba(160, 160, 160, 0.1)",
                  drawBorder: false,
                },
              },
              x: {
                ticks: { color: "#A0A0A0", font: { size: 11 } },
                grid: { display: false },
              },
            },
            plugins: {
              legend: {
                display: true,
                position: "top",
                labels: {
                  color: "#E0E0E0",
                  font: { size: 12 },
                  padding: 15,
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(30, 30, 30, 0.95)",
                titleColor: "#ff7f50",
                bodyColor: "#E0E0E0",
                borderColor: "#ff7f50",
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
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
              easing: "easeOutQuart",
            },
          },
        });
      }

      // Profits Chart
      const profitsCtx = profitsChartRef.current?.getContext("2d");
      if (profitsCtx) {
        chartInstancesRef.current.profits = new Chart(profitsCtx, {
          type: "bar",
          data: {
            labels: ["Revenue"],
            datasets: [
              {
                label: "Total Revenue",
                data: [totalRevenue],
                backgroundColor: "rgba(255, 127, 80, 0.8)",
                borderColor: "#ff7f50",
                borderWidth: 2,
                borderRadius: 8,
                barPercentage: 0.5,
              },
              {
                label: "Pending Revenue",
                data: [totalPendingRevenue],
                backgroundColor: "rgba(255, 179, 71, 0.8)",
                borderColor: "#ffb347",
                borderWidth: 2,
                borderRadius: 8,
                barPercentage: 0.5,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: "Amount (USD)",
                  color: "#E0E0E0",
                  font: { size: 12, weight: "bold" },
                },
                ticks: {
                  callback: function (value) {
                    return "$" + (value / 1000000).toFixed(1) + "M";
                  },
                  color: "#A0A0A0",
                  font: { size: 11 },
                },
                grid: {
                  color: "rgba(160, 160, 160, 0.1)",
                  drawBorder: false,
                },
              },
              x: {
                ticks: { color: "#A0A0A0", font: { size: 11 } },
                grid: { display: false },
              },
            },
            plugins: {
              legend: {
                display: true,
                position: "top",
                labels: {
                  color: "#E0E0E0",
                  font: { size: 12 },
                  padding: 15,
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(30, 30, 30, 0.95)",
                titleColor: "#ff7f50",
                bodyColor: "#E0E0E0",
                borderColor: "#ff7f50",
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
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
              easing: "easeOutQuart",
            },
          },
        });
      }
    }

    return () => {
      if (chartInstancesRef.current.investments) {
        chartInstancesRef.current.investments.destroy();
        chartInstancesRef.current.investments = null;
      }
      if (chartInstancesRef.current.profits) {
        chartInstancesRef.current.profits.destroy();
        chartInstancesRef.current.profits = null;
      }
    };
  }, [projects, isLoading, totalBudget, totalSpent, totalRevenue, totalPendingRevenue]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleExport = () => {
    const loadingToast = toast.loading("Preparing export...");
    setTimeout(() => {
      toast.dismiss(loadingToast);
      toast.success("Overview metrics exported successfully! 📊", {
        duration: 3000,
      });
    }, 1500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex items-center justify-center md:ml-72">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-builderSync-accent border-t-transparent rounded-full animate-spin"></div>
          <p className="text-builderSync-text/70 font-semibold">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter md:ml-72 p-6 md:p-8">
      {/* Header */}
      <header className="mb-8 animate-slide-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-2">
              Projects Overview
            </h1>
            <p className="text-builderSync-text/60 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Time Range Filter */}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2.5 bg-builderSync-card border-2 border-builderSync-border rounded-xl text-builderSync-text font-semibold focus:outline-none focus:border-builderSync-accent transition-colors duration-300"
            >
              <option value="all">All Time</option>
              <option value="year">This Year</option>
              <option value="month">This Month</option>
              <option value="week">This Week</option>
            </select>

            {/* Export Button */}
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-xl font-bold hover:shadow-lg hover:shadow-builderSync-accent/50 transition-all duration-300 hover:scale-105"
            >
              <DocumentArrowDownIcon className="w-5 h-5" />
              Export
            </button>
          </div>
        </div>
      </header>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Revenue Card */}
        <div className="group relative bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300 hover:shadow-xl hover:shadow-builderSync-accent/20 animate-slide-in overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-builderSync-accent/5 rounded-full blur-3xl group-hover:bg-builderSync-accent/10 transition-all duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-builderSync-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <CurrencyDollarIcon className="w-7 h-7 text-builderSync-accent" />
              </div>
              <span className="flex items-center gap-1 text-green-400 text-sm font-semibold">
                <ArrowTrendingUpIcon className="w-4 h-4" />
                +12%
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-1">
              Total Revenue
            </h3>
            <p className="text-3xl font-black text-builderSync-accent">
              ${(totalRevenue / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              From {projectCount} projects
            </p>
          </div>
        </div>

        {/* Total Investments Card */}
        <div className="group relative bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300 hover:shadow-xl hover:shadow-builderSync-accent/20 animate-slide-in [animation-delay:100ms] overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-builderSync-hover/5 rounded-full blur-3xl group-hover:bg-builderSync-hover/10 transition-all duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-builderSync-hover/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <ChartBarIcon className="w-7 h-7 text-builderSync-hover" />
              </div>
              <span className="flex items-center gap-1 text-blue-400 text-sm font-semibold">
                {((totalSpent / totalBudget) * 100).toFixed(0)}%
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-1">
              Total Investments
            </h3>
            <p className="text-3xl font-black text-builderSync-hover">
              ${(totalBudget / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              ${(totalSpent / 1000000).toFixed(2)}M spent
            </p>
          </div>
        </div>

        {/* Active Projects Card */}
        <div className="group relative bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300 hover:shadow-xl hover:shadow-builderSync-accent/20 animate-slide-in [animation-delay:200ms] overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl group-hover:bg-green-500/10 transition-all duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BuildingOfficeIcon className="w-7 h-7 text-green-400" />
              </div>
              <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold">
                Active
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-1">
              Active Projects
            </h3>
            <p className="text-3xl font-black text-green-400">
              {ongoingProjects}
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              {completedProjects} completed
            </p>
          </div>
        </div>

        {/* Profit Margin Card */}
        <div className="group relative bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300 hover:shadow-xl hover:shadow-builderSync-accent/20 animate-slide-in [animation-delay:300ms] overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl group-hover:bg-purple-500/10 transition-all duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <ArrowTrendingUpIcon className="w-7 h-7 text-purple-400" />
              </div>
              <span className="flex items-center gap-1 text-purple-400 text-sm font-semibold">
                {profitMargin > 0 ? "+" : ""}
                {profitMargin.toFixed(1)}%
              </span>
            </div>
            <h3 className="text-sm font-semibold text-builderSync-text/70 mb-1">
              Profit Margin
            </h3>
            <p className="text-3xl font-black text-purple-400">
                            ${(totalProfit / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-builderSync-text/50 mt-2">
              Net profit across all projects
            </p>
          </div>
        </div>
      </div>

      {/* Financial Overview Charts */}
      <div className="bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border p-6 md:p-8 mb-8 shadow-lg animate-slide-in [animation-delay:400ms]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black flex items-center gap-3">
            <ChartBarIcon className="w-7 h-7 text-builderSync-accent" />
            Financial Overview
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedMetric("investments")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                selectedMetric === "investments" || selectedMetric === "all"
                  ? "bg-builderSync-accent text-builderSync-dark"
                  : "bg-builderSync-dark text-builderSync-text/70 hover:text-builderSync-text"
              }`}
            >
              Investments
            </button>
            <button
              onClick={() => setSelectedMetric("profits")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                selectedMetric === "profits" || selectedMetric === "all"
                  ? "bg-builderSync-accent text-builderSync-dark"
                  : "bg-builderSync-dark text-builderSync-text/70 hover:text-builderSync-text"
              }`}
            >
              Revenue
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Investments Chart */}
          {(selectedMetric === "all" || selectedMetric === "investments") && (
            <div className="bg-builderSync-dark/50 rounded-xl p-6 border border-builderSync-border">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-builderSync-accent"></div>
                Investment Analysis
              </h3>
              <div style={{ height: "300px", position: "relative" }}>
                <canvas ref={investmentsChartRef}></canvas>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-builderSync-card/50 rounded-lg p-3">
                  <p className="text-xs text-builderSync-text/60 mb-1">
                    Budget Remaining
                  </p>
                  <p className="text-lg font-bold text-builderSync-accent">
                    ${((totalBudget - totalSpent) / 1000000).toFixed(2)}M
                  </p>
                </div>
                <div className="bg-builderSync-card/50 rounded-lg p-3">
                  <p className="text-xs text-builderSync-text/60 mb-1">
                    Utilization Rate
                  </p>
                  <p className="text-lg font-bold text-builderSync-hover">
                    {((totalSpent / totalBudget) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Profits Chart */}
          {(selectedMetric === "all" || selectedMetric === "profits") && (
            <div className="bg-builderSync-dark/50 rounded-xl p-6 border border-builderSync-border">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-builderSync-hover"></div>
                Revenue Breakdown
              </h3>
              <div style={{ height: "300px", position: "relative" }}>
                <canvas ref={profitsChartRef}></canvas>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-builderSync-card/50 rounded-lg p-3">
                  <p className="text-xs text-builderSync-text/60 mb-1">
                    Collected
                  </p>
                  <p className="text-lg font-bold text-builderSync-accent">
                    ${((totalRevenue - totalPendingRevenue) / 1000000).toFixed(2)}M
                  </p>
                </div>
                <div className="bg-builderSync-card/50 rounded-lg p-3">
                  <p className="text-xs text-builderSync-text/60 mb-1">
                    Collection Rate
                  </p>
                  <p className="text-lg font-bold text-green-400">
                    {(
                      ((totalRevenue - totalPendingRevenue) / totalRevenue) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Projects Progress & Sales */}
      <div className="bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-2xl border border-builderSync-border p-6 md:p-8 shadow-lg animate-slide-in [animation-delay:500ms]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black flex items-center gap-3">
            <BuildingOfficeIcon className="w-7 h-7 text-builderSync-accent" />
            Projects Progress & Sales
          </h2>
          <p className="text-sm text-builderSync-text/60">
            {projectCount} {projectCount === 1 ? "project" : "projects"} total
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <BuildingOfficeIcon className="w-16 h-16 text-builderSync-text/30 mb-4" />
            <p className="text-builderSync-text/70 text-lg font-semibold mb-2">
              No projects available
            </p>
            <p className="text-builderSync-text/50 text-sm">
              Create your first project to see analytics here
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((project, index) => {
              const progress = Math.round(
                (project.floorsCompleted / project.totalFloors) * 100
              );
              const salesProgress = Math.round(
                (project.apartmentsSold / project.totalApartments) * 100
              );
              const isOngoing = project.status === "Ongoing";

              return (
                <div
                  key={project.id}
                  className="group relative bg-builderSync-dark/50 rounded-xl p-6 border border-builderSync-border hover:border-builderSync-accent transition-all duration-300 hover:shadow-xl hover:shadow-builderSync-accent/20 animate-slide-in"
                  style={{ animationDelay: `${(index + 6) * 100}ms` }}
                >
                  {/* Project Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-builderSync-accent to-builderSync-hover flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                        <BuildingOfficeIcon className="w-7 h-7 text-builderSync-dark" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold truncate group-hover:text-builderSync-accent transition-colors duration-300">
                          {project.name}
                        </h3>
                        <p className="text-xs text-builderSync-text/50">
                          {project.totalFloors} floors • {project.totalApartments}{" "}
                          units
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                        isOngoing
                          ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                          : "bg-green-500/20 text-green-400 border border-green-500/30"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Construction Progress */}
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-builderSync-text/70">
                        Construction Progress
                      </p>
                      <span className="text-sm font-bold text-builderSync-accent">
                        {progress}%
                      </span>
                    </div>
                    <div className="relative w-full h-3 bg-builderSync-border rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-builderSync-accent to-builderSync-hover rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${progress}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                    <p className="text-xs text-builderSync-text/50 mt-1">
                      {project.floorsCompleted} of {project.totalFloors} floors
                      completed
                    </p>
                  </div>

                  {/* Sales Progress */}
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-builderSync-text/70">
                        Sales Progress
                      </p>
                      <span className="text-sm font-bold text-builderSync-hover">
                        {salesProgress}%
                      </span>
                    </div>
                    <div className="relative w-full h-3 bg-builderSync-border rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-builderSync-hover to-yellow-400 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${salesProgress}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                    <p className="text-xs text-builderSync-text/50 mt-1">
                      {project.apartmentsSold} of {project.totalApartments}{" "}
                      apartments sold
                    </p>
                  </div>

                  {/* Financial Summary */}
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-builderSync-border">
                    <div>
                      <p className="text-xs text-builderSync-text/50 mb-1">
                        Revenue
                      </p>
                      <p className="text-sm font-bold text-builderSync-accent">
                        ${(project.totalRevenue / 1000000).toFixed(2)}M
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-builderSync-text/50 mb-1">
                        Pending
                      </p>
                      <p className="text-sm font-bold text-yellow-400">
                        ${(project.pendingRevenue / 1000000).toFixed(2)}M
                      </p>
                    </div>
                  </div>

                  {/* View Details Link */}
                  <button className="w-full mt-4 py-2 px-4 bg-builderSync-card hover:bg-builderSync-accent hover:text-builderSync-dark rounded-lg text-sm font-semibold transition-all duration-300 group/btn border border-builderSync-border hover:border-builderSync-accent">
                    <span className="flex items-center justify-center gap-2">
                      View Details
                      <svg
                        className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-200"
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
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 animate-slide-in [animation-delay:600ms]">
        <div className="bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-builderSync-text/70">
              Average Project Size
            </h3>
            <BuildingOfficeIcon className="w-5 h-5 text-builderSync-accent" />
          </div>
          <p className="text-2xl font-black text-builderSync-accent mb-1">
            {projectCount > 0
              ? Math.round(
                  projects.reduce((sum, p) => sum + p.totalApartments, 0) /
                    projectCount
                )
              : 0}
          </p>
          <p className="text-xs text-builderSync-text/50">Units per project</p>
        </div>

        <div className="bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-builderSync-text/70">
              Overall Completion
            </h3>
            <ChartBarIcon className="w-5 h-5 text-builderSync-hover" />
          </div>
          <p className="text-2xl font-black text-builderSync-hover mb-1">
            {projectCount > 0
              ? Math.round(
                  (projects.reduce(
                    (sum, p) => sum + (p.floorsCompleted / p.totalFloors) * 100,
                    0
                  ) /
                    projectCount)
                )
              : 0}
            %
          </p>
          <p className="text-xs text-builderSync-text/50">
            Average across projects
          </p>
        </div>

        <div className="bg-gradient-to-br from-builderSync-card to-builderSync-dark rounded-xl border border-builderSync-border p-6 hover:border-builderSync-accent transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-builderSync-text/70">
              Sales Conversion
            </h3>
            <CurrencyDollarIcon className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-2xl font-black text-green-400 mb-1">
            {projectCount > 0
              ? Math.round(
                  (projects.reduce((sum, p) => sum + p.apartmentsSold, 0) /
                    projects.reduce((sum, p) => sum + p.totalApartments, 0)) *
                    100
                )
              : 0}
            %
          </p>
          <p className="text-xs text-builderSync-text/50">
            Units sold vs available
          </p>
        </div>
      </div>
    </div>
  );
};

export default Overview;