// src/pages/project/Tenders.jsx
import { useState, useEffect } from "react";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  DocumentTextIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  ArrowTopRightOnSquareIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const mockTenders = [
  {
    referenceNumber: "PW-$$123-45678",
    solicitationNumber: "W1234-567890",
    title: "Construction of New Office Building in Ottawa",
    organization: "Public Services and Procurement Canada",
    regionOfDelivery: "Ontario",
    regionOfOpportunity: "Canada",
    agreementType: "Free Trade Agreement",
    estimatedValue: "$1,200,000.00",
    publicationDate: "2025-04-01",
    closingDate: "2025-05-01",
    status: "open",
    category: "CNST",
    url: "https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/12345",
  },
  {
    referenceNumber: "PW-$$456-78901",
    solicitationNumber: "W5678-901234",
    title: "Supply of Medical Equipment",
    organization: "Health Canada",
    regionOfDelivery: "Quebec",
    regionOfOpportunity: "Canada",
    agreementType: "None",
    estimatedValue: "$500,000.00",
    publicationDate: "2025-03-15",
    closingDate: "2025-04-15",
    status: "open",
    category: "GD",
    url: "https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/67890",
  },
  {
    referenceNumber: "PW-$$789-12345",
    solicitationNumber: "W9012-345678",
    title: "IT Consulting Services",
    organization: "Innovation, Science and Economic Development Canada",
    regionOfDelivery: "British Columbia",
    regionOfOpportunity: "Canada",
    agreementType: "Free Trade Agreement",
    estimatedValue: "$300,000.00",
    publicationDate: "2025-02-20",
    closingDate: "2025-03-20",
    status: "expired",
    category: "SRV",
    url: "https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/54321",
  },
  {
    referenceNumber: "PW-$$012-67890",
    solicitationNumber: "W3456-789012",
    title: "Maintenance for Government Vehicles",
    organization: "Transport Canada",
    regionOfDelivery: "Alberta",
    regionOfOpportunity: "Canada",
    agreementType: "None",
    estimatedValue: "$150,000.00",
    publicationDate: "2025-01-10",
    closingDate: "2025-02-10",
    status: "cancelled",
    category: "SRVTGD",
    url: "https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/98765",
  },
  {
    referenceNumber: "PW-$$345-11223",
    solicitationNumber: "W7890-123456",
    title: "Bridge Reconstruction in Toronto",
    organization: "Infrastructure Canada",
    regionOfDelivery: "Ontario",
    regionOfOpportunity: "Canada",
    agreementType: "Free Trade Agreement",
    estimatedValue: "$2,500,000.00",
    publicationDate: "2025-03-25",
    closingDate: "2025-04-25",
    status: "open",
    category: "CNST",
    url: "https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/11223",
  },
];

const Tenders = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [filteredTenders, setFilteredTenders] = useState(mockTenders);
  const [showFilters, setShowFilters] = useState(false);

  const statusOptions = [
    { value: "All", label: "All Statuses", count: mockTenders.length },
    { value: "open", label: "Open", count: mockTenders.filter(t => t.status === "open").length },
    { value: "expired", label: "Expired", count: mockTenders.filter(t => t.status === "expired").length },
    { value: "cancelled", label: "Cancelled", count: mockTenders.filter(t => t.status === "cancelled").length },
  ];

  const categoryOptions = [
    { value: "All", label: "All Categories" },
    { value: "CNST", label: "Construction" },
    { value: "GD", label: "Goods" },
    { value: "SRV", label: "Services" },
    { value: "SRVTGD", label: "Services Related to Goods" },
  ];

  // Filter tenders
  useEffect(() => {
    let result = mockTenders;
    
    if (searchTerm) {
      result = result.filter((tender) =>
        tender.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tender.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tender.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== "All") {
      result = result.filter((tender) => tender.status === statusFilter);
    }
    
    if (categoryFilter !== "All") {
      result = result.filter((tender) => tender.category === categoryFilter);
    }
    
    setFilteredTenders(result);
  }, [searchTerm, statusFilter, categoryFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case "open":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "expired":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "cancelled":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      default:
        return "bg-builderSync-border text-builderSync-text border-builderSync-border";
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "CNST":
        return "🏗️";
      case "GD":
        return "📦";
      case "SRV":
        return "💼";
      case "SRVTGD":
        return "🔧";
      default:
        return "📄";
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setCategoryFilter("All");
  };

  const activeFiltersCount = [
    searchTerm !== "",
    statusFilter !== "All",
    categoryFilter !== "All",
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter">
      {/* Background grid pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <svg className="w-full h-full">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#444444" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <main className="relative p-6 md:p-8 md:ml-72 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-slide-in">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl md:text-4xl font-bold text-builderSync-text">
              Tenders
            </h1>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 bg-builderSync-accent/20 border border-builderSync-accent/30 text-builderSync-accent rounded-full text-sm font-semibold">
                {filteredTenders.length} {filteredTenders.length === 1 ? "Tender" : "Tenders"}
              </span>
            </div>
          </div>
          <p className="text-builderSync-text/60">
            Browse and filter available tender opportunities
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-6 space-y-4 animate-slide-in animation-delay-100">
          {/* Search Bar */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-builderSync-text/40" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, organization, or reference number..."
              className="w-full pl-12 pr-4 py-3.5 bg-builderSync-card border border-builderSync-border rounded-xl text-builderSync-text placeholder:text-builderSync-text/40 focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200"
              aria-label="Search tenders"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-builderSync-text/40 hover:text-builderSync-accent transition-colors duration-200"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Filter Toggle and Active Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all duration-200 ${
                showFilters || activeFiltersCount > 0
                  ? "bg-builderSync-accent text-builderSync-dark"
                  : "bg-builderSync-card border border-builderSync-border text-builderSync-text hover:border-builderSync-accent"
              }`}
            >
              <FunnelIcon className="w-5 h-5" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-builderSync-dark/30 rounded-full text-xs font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-4 py-2.5 bg-builderSync-card border border-builderSync-border rounded-xl text-builderSync-text/70 hover:text-builderSync-text hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-200"
              >
                <XMarkIcon className="w-5 h-5" />
                Clear Filters
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-builderSync-card border border-builderSync-border rounded-xl animate-slide-in">
              <div>
                <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full p-3 bg-builderSync-dark border border-builderSync-border text-builderSync-text rounded-lg focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200 cursor-pointer"
                  aria-label="Filter by status"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} {option.count !== undefined && `(${option.count})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full p-3 bg-builderSync-dark border border-builderSync-border text-builderSync-text rounded-lg focus:outline-none focus:border-builderSync-accent focus:ring-2 focus:ring-builderSync-accent/20 transition-all duration-200 cursor-pointer"
                  aria-label="Filter by category"
                >
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Tender Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTenders.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 animate-fade-in">
              <DocumentTextIcon className="w-16 h-16 text-builderSync-text/20 mb-4" />
              <p className="text-xl font-semibold text-builderSync-text/70 mb-2">
                No tenders found
              </p>
              <p className="text-builderSync-text/50 text-center max-w-md">
                Try adjusting your search or filters to find what you're looking for
              </p>
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="mt-4 px-6 py-2.5 bg-builderSync-accent text-builderSync-dark rounded-lg font-semibold hover:bg-builderSync-hover transition-all duration-200"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            filteredTenders.map((tender, index) => (
              <div
                key={tender.referenceNumber}
                className="group bg-builderSync-card border border-builderSync-border rounded-xl p-6 hover:border-builderSync-accent hover:shadow-lg hover:shadow-builderSync-accent/10 transition-all duration-300 animate-slide-in flex flex-col"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getCategoryIcon(tender.category)}</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${getStatusColor(
                        tender.status
                      )}`}
                    >
                      {tender.status}
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h2 className="text-lg font-bold text-builderSync-text mb-3 line-clamp-2 group-hover:text-builderSync-accent transition-colors duration-200">
                  {tender.title}
                </h2>

                {/* Organization */}
                <div className="flex items-start gap-2 mb-4 pb-4 border-b border-builderSync-border">
                  <BuildingOfficeIcon className="w-5 h-5 text-builderSync-accent flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-builderSync-text/70 line-clamp-2">
                    {tender.organization}
                  </p>
                </div>

                {/* Key Info Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <CurrencyDollarIcon className="w-4 h-4 text-builderSync-accent flex-shrink-0" />
                    <div>
                      <p className="text-builderSync-text/50 text-xs">Value</p>
                      <p className="text-builderSync-text font-semibold">
                        {tender.estimatedValue}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="w-4 h-4 text-builderSync-accent flex-shrink-0" />
                    <div>
                      <p className="text-builderSync-text/50 text-xs">Region</p>
                      <p className="text-builderSync-text font-semibold">
                        {tender.regionOfDelivery}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Reference Numbers */}
                <div className="space-y-2 mb-4 p-3 bg-builderSync-dark/50 rounded-lg">
                  <div className="flex justify-between text-xs">
                    <span className="text-builderSync-text/50">Reference:</span>
                    <span className="text-builderSync-text font-mono">
                      {tender.referenceNumber}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-builderSync-text/50">Solicitation:</span>
                    <span className="text-builderSync-text font-mono">
                      {tender.solicitationNumber}
                    </span>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="flex items-start gap-2">
                    <CalendarIcon className="w-4 h-4 text-builderSync-text/50 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-builderSync-text/50 text-xs">Published</p>
                      <p className="text-builderSync-text font-semibold">
                        {new Date(tender.publicationDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CalendarIcon className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-builderSync-text/50 text-xs">Closing</p>
                      <p className="text-builderSync-text font-semibold">
                        {new Date(tender.closingDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* View Button */}
                <a
                  href={tender.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark rounded-lg font-semibold hover:shadow-lg hover:shadow-builderSync-accent/30 transition-all duration-200 group"
                  aria-label={`View ${tender.title}`}
                >
                  View Tender
                  <ArrowTopRightOnSquareIcon className="w-5 h-5 group-hover:scale-110 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                </a>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Tenders;