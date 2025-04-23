// src/pages/project/Tenders.jsx
import { useState, useEffect } from "react";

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
  const [categoryFilter, setCategoryFilter] = useState("CNST");
  const [filteredTenders, setFilteredTenders] = useState(mockTenders);

  // Filter tenders
  useEffect(() => {
    let result = mockTenders;
    if (searchTerm) {
      result = result.filter((tender) =>
        tender.title.toLowerCase().includes(searchTerm.toLowerCase())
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

  return (
    <div className="min-h-screen bg-builderSync-dark text-builderSync-text font-inter flex relative">
      <main className="flex-1 p-8 md:ml-64 relative bg-builderSync-dark">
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

        <section className="py-12 relative z-10 w-full">
          {/* Heading and Search Bar */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-semibold text-builderSync-text animate-slide-in">
              Tenders
            </h1>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tenders..."
              className="w-full max-w-xs p-3 bg-[#252525] border border-builderSync-border text-builderSync-text focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in"
              aria-label="Search tenders"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-3 bg-builderSync-card border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in animation-delay-100"
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="open">Open</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="p-3 bg-builderSync-card border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200 animate-slide-in animation-delay-200"
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              <option value="CNST">Construction</option>
              <option value="GD">Goods</option>
              <option value="SRV">Services</option>
              <option value="SRVTGD">Services Related to Goods</option>
            </select>
          </div>

          {/* Tender Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredTenders.length === 0 ? (
              <p className="text-builderSync-accent text-center col-span-full animate-fade-in">
                No tenders found.
              </p>
            ) : (
              filteredTenders.map((tender, index) => (
                <div
                  key={tender.referenceNumber}
                  className="bg-builderSync-card p-6 rounded-xl border border-builderSync-border shadow-md hover:border-builderSync-accent hover:shadow-lg transition duration-300 animate-slide-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex flex-col h-full gap-4">
                    {/* Header: Title and Status */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between">
                        <h2 className="text-xl font-bold text-builderSync-text line-clamp-2">
                          {tender.title}
                        </h2>
                        <span
                          className={`px-4 py-1.5 rounded-full text-sm font-semibold uppercase tracking-wide ${
                            tender.status === "open"
                              ? "bg-green-800 text-green-300"
                              : tender.status === "expired"
                              ? "bg-red-800 text-red-300"
                              : "bg-yellow-800 text-yellow-300"
                          }`}
                        >
                          {tender.status}
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="grid grid-cols-2 gap-4 text-base text-builderSync-accent">
                      <div>
                        <span className="font-semibold text-builderSync-text">
                          Reference:
                        </span>{" "}
                        {tender.referenceNumber}
                      </div>
                      <div>
                        <span className="font-semibold text-builderSync-text">
                          Solicitation:
                        </span>{" "}
                        {tender.solicitationNumber}
                      </div>
                      <div className="col-span-2">
                        <span className="font-semibold text-builderSync-text">
                          Organization:
                        </span>{" "}
                        {tender.organization}
                      </div>
                      <div>
                        <span className="font-semibold text-builderSync-text">
                          Delivery:
                        </span>{" "}
                        {tender.regionOfDelivery}
                      </div>
                      <div>
                        <span className="font-semibold text-builderSync-text">
                          Opportunity:
                        </span>{" "}
                        {tender.regionOfOpportunity}
                      </div>
                      <div>
                        <span className="font-semibold text-builderSync-text">
                          Agreement:
                        </span>{" "}
                        {tender.agreementType}
                      </div>
                      <div>
                        <span className="font-semibold text-builderSync-text">
                          Value:
                        </span>{" "}
                        {tender.estimatedValue}
                      </div>
                    </div>

                    {/* Dates and Action */}
                    <div className="mt-auto flex flex-col gap-3">
                      <div className="grid grid-cols-2 gap-4 text-base text-builderSync-accent">
                        <div>
                          <span className="font-semibold text-builderSync-text">
                            Published:
                          </span>{" "}
                          {tender.publicationDate}
                        </div>
                        <div>
                          <span className="font-semibold text-builderSync-text">
                            Closing:
                          </span>{" "}
                          <span className="text-builderSync-text">
                            {tender.closingDate}
                          </span>
                        </div>
                      </div>
                      <a
                        href={tender.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center px-8 py-3 bg-builderSync-accent text-[#121212] rounded-md font-semibold hover:bg-builderSync-hover transition duration-200"
                        aria-label={`View ${tender.title}`}
                      >
                        View Tender
                        <svg
                          className="w-4 h-4 ml-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Tenders;
