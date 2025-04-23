// src/pages/Landing.jsx
import { Link } from "react-router-dom";

const Landing = () => {
  return (
    <div className="bg-builderSync-dark text-builderSync-text font-inter">
      {/* Navbar */}
      <nav className="fixed top-0 w-full flex justify-between items-center px-6 py-6 bg-builderSync-dark/80 backdrop-blur-sm z-10">
        <h1 className="text-2xl font-bold">builderSync</h1>
        <div className="flex-1 flex justify-end">
          <Link
            to="/signin"
            className="bg-builderSync-accent text-[#121212] px-4 py-2 rounded-md hover:bg-builderSync-hover hover:text-[#121212] transition"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center pt-24 px-6">
        {/* Industrial Animation */}
        <div className="absolute inset-0 w-full h-full opacity-40 pointer-events-none">
          <svg
            className="w-full h-full"
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop
                  offset="0%"
                  style={{ stopColor: "#B0B0B0", stopOpacity: 1 }}
                />
                <stop
                  offset="100%"
                  style={{ stopColor: "#444444", stopOpacity: 0.5 }}
                />
              </linearGradient>
            </defs>
            <g>
              {/* Ground Plane */}
              <rect
                x="0"
                y="600"
                width="1600"
                height="300"
                fill="#444444"
                opacity="0.3"
                className="animate-fade-slow"
              />
              {/* Background Factory */}
              <g className="animate-draw-blueprint">
                <rect
                  x="150"
                  y="400"
                  width="200"
                  height="200"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="3"
                  opacity="0.5"
                  strokeDasharray="800"
                />
                {/* Windows */}
                <rect
                  x="170"
                  y="420"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.3"
                  className="animate-pulse-slow"
                />
                <rect
                  x="200"
                  y="420"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.3"
                  className="animate-pulse-slow delay-500"
                />
                <rect
                  x="230"
                  y="420"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.3"
                  className="animate-pulse-slow delay-1000"
                />
                <rect
                  x="170"
                  y="460"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.3"
                  className="animate-pulse-slow delay-1500"
                />
                {/* Smokestacks */}
                <rect
                  x="250"
                  y="350"
                  width="50"
                  height="50"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="2"
                />
                <path
                  d="M300 400 V360"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="4"
                  className="animate-smoke"
                />
                <rect
                  x="270"
                  y="380"
                  width="30"
                  height="20"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="2"
                />
                <path
                  d="M290 380 V360"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="3"
                  className="animate-smoke delay-500"
                />
                {/* Rooftop Vent */}
                <circle
                  cx="200"
                  y="400"
                  r="15"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow"
                />
              </g>
              {/* Midground Skyscraper */}
              <g className="animate-draw-blueprint delay-500">
                <rect
                  x="450"
                  y="350"
                  width="250"
                  height="250"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="4"
                  opacity="0.7"
                  strokeDasharray="1000"
                />
                {/* Windows */}
                <rect
                  x="470"
                  y="370"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow"
                />
                <rect
                  x="500"
                  y="370"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow delay-500"
                />
                <rect
                  x="530"
                  y="370"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow delay-1000"
                />
                <rect
                  x="470"
                  y="410"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow delay-1500"
                />
                <rect
                  x="500"
                  y="410"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow"
                />
                <rect
                  x="530"
                  y="410"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow delay-500"
                />
                {/* Rooftop Sign */}
                <rect
                  x="550"
                  y="300"
                  width="50"
                  height="50"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="3"
                />
                <rect
                  x="560"
                  y="310"
                  width="10"
                  height="10"
                  fill="#888888"
                  opacity="0.5"
                  className="animate-pulse-slow delay-1000"
                />
                {/* Antenna */}
                <path
                  d="M580 300 V280"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  className="animate-sway-slow"
                />
                <circle
                  cx="580"
                  y="280"
                  r="5"
                  fill="#888888"
                  opacity="0.6"
                  className="animate-pulse-slow"
                />
              </g>
              {/* Foreground Industrial Complex */}
              <g className="animate-draw-blueprint delay-1000">
                <rect
                  x="800"
                  y="300"
                  width="300"
                  height="300"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="5"
                  strokeDasharray="1200"
                />
                {/* Windows */}
                <rect
                  x="820"
                  y="320"
                  width="30"
                  height="30"
                  fill="#888888"
                  opacity="0.5"
                  className="animate-pulse-slow"
                />
                <rect
                  x="870"
                  y="320"
                  width="30"
                  height="30"
                  fill="#888888"
                  opacity="0.5"
                  className="animate-pulse-slow delay-500"
                />
                <rect
                  x="820"
                  y="370"
                  width="30"
                  height="30"
                  fill="#888888"
                  opacity="0.5"
                  className="animate-pulse-slow delay-1000"
                />
                {/* Loading Dock */}
                <rect
                  x="920"
                  y="500"
                  width="60"
                  height="100"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="3"
                  opacity="0.6"
                />
                <rect
                  x="940"
                  y="520"
                  width="20"
                  height="20"
                  fill="#888888"
                  opacity="0.4"
                  className="animate-pulse-slow delay-1500"
                />
                {/* Rooftop Crane */}
                <path
                  d="M950 250 V200 H1000"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="3"
                  opacity="0.7"
                />
                <path
                  d="M1000 200 V230"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  className="animate-crane delay-500"
                />
                {/* Pipes */}
                <path
                  d="M1000 300 L1020 280 L1040 300"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="3"
                  className="animate-scaffold"
                />
                <path
                  d="M850 300 V270"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="3"
                  className="animate-smoke delay-1000"
                />
              </g>
              {/* Main Crane */}
              <g className="animate-draw-blueprint delay-1500">
                <path
                  d="M1200 400 V200 H1400"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="5"
                  strokeDasharray="800"
                />
                <path
                  d="M1400 200 V270"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="4"
                  className="animate-crane"
                />
                {/* Counterweight */}
                <rect
                  x="1220"
                  y="200"
                  width="30"
                  height="20"
                  fill="#888888"
                  opacity="0.6"
                />
                {/* Cable */}
                <path
                  d="M1400 240 L1420 300"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="2"
                  className="animate-sway-slow"
                />
              </g>
              {/* Vehicles */}
              <g className="animate-move-vehicle">
                <rect
                  x="300"
                  y="620"
                  width="60"
                  height="30"
                  fill="#888888"
                  opacity="0.6"
                />
                <circle cx="330" cy="645" r="6" fill="#444444" />
                <circle cx="350" cy="645" r="6" fill="#444444" />
              </g>
              <g className="animate-move-vehicle delay-1000">
                <rect
                  x="600"
                  y="670"
                  width="50"
                  height="25"
                  fill="#888888"
                  opacity="0.6"
                />
                <circle cx="620" cy="690" r="5" fill="#444444" />
                <circle cx="640" cy="690" r="5" fill="#444444" />
              </g>
              {/* Worker */}
              <rect
                x="400"
                y="610"
                width="20"
                height="30"
                fill="#B0B0B0"
                opacity="0.5"
                className="animate-sway-slow"
              />
              {/* Roads */}
              <path
                d="M0 600 H1600 M100 650 H1500"
                stroke="#444444"
                strokeWidth="6"
                className="animate-draw-line"
                strokeDasharray="3200"
              />
              {/* Greenery */}
              <path
                d="M200 610 Q210 590 220 610 Q230 590 240 610"
                fill="#888888"
                opacity="0.5"
                className="animate-sway-slow"
              />
              <path
                d="M1100 620 Q1110 600 1120 620 Q1130 600 1140 620"
                fill="#888888"
                opacity="0.5"
                className="animate-sway-slow delay-1000"
              />
            </g>
          </svg>
        </div>

        {/* Hero Content */}
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            Build the Future
          </h1>
          <p className="text-xl text-builderSync-accent mb-8 max-w-lg">
            builderSync delivers 3D project management, AI-driven insights, and
            seamless collaboration for real estate innovators.
          </p>
          <Link
            to="/signin"
            className="bg-builderSync-accent text-[#121212] px-6 py-3 rounded-md text-lg font-semibold hover:bg-builderSync-hover hover:text-[#121212] transition mx-auto"
          >
            Get Started
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-center mb-12">
          Tools for Modern Builders
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="bg-builderSync-card p-8 rounded-lg border border-builderSync-border">
            <h3 className="text-2xl font-semibold mb-4">3D Visualization</h3>
            <p className="text-builderSync-accent">
              Transform blueprints into interactive 3D models for clients and
              teams.
            </p>
          </div>
          <div className="bg-builderSync-card p-8 rounded-lg border border-builderSync-border">
            <h3 className="text-2xl font-semibold mb-4">AI Analytics</h3>
            <p className="text-builderSync-accent">
              Optimize budgets and timelines with predictive financial tools.
            </p>
          </div>
          <div className="bg-builderSync-card p-8 rounded-lg border border-builderSync-border">
            <h3 className="text-2xl font-semibold mb-4">Collaboration</h3>
            <p className="text-builderSync-accent">
              Connect stakeholders in real-time with secure, intuitive
              workflows.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 max-w-7xl mx-auto px-6 bg-builderSync-card">
        <h2 className="text-4xl font-bold text-center mb-12">
          What Builders Say
        </h2>
        <div className="grid gap-8 md:grid-cols-2">
          <div className="p-8 rounded-lg border border-builderSync-border">
            <p className="text-builderSync-accent mb-4">
              “builderSync’s 3D tools cut our presentation time in half.”
            </p>
            <p className="text-builderSync-text font-semibold">
              — Lauren M., Architect, Vancouver
            </p>
          </div>
          <div className="p-8 rounded-lg border border-builderSync-border">
            <p className="text-builderSync-accent mb-4">
              “The AI saved us from a costly overrun. It’s a game-changer.”
            </p>
            <p className="text-builderSync-text font-semibold">
              — David S., Developer, Denver
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold mb-6">Start Building Today</h2>
        <p className="text-xl text-builderSync-accent mb-8">
          Join thousands of professionals shaping real estate with builderSync.
        </p>
        <Link
          to="/signin"
          className="bg-builderSync-accent text-[#121212] px-6 py-3 rounded-md text-lg font-semibold hover:bg-builderSync-hover hover:text-[#121212] transition"
        >
          Try Free
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-builderSync-card py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">builderSync</h3>
            <p className="text-builderSync-accent text-sm">
              Empowering real estate with next-gen tools.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-builderSync-accent text-sm">
              <li>
                <Link to="/features" className="hover:text-builderSync-text">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-builderSync-text">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-builderSync-accent text-sm">
              <li>
                <Link to="/about" className="hover:text-builderSync-text">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-builderSync-text">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Connect</h4>
            <ul className="space-y-2 text-builderSync-accent text-sm">
              <li>
                <a
                  href="https://twitter.com"
                  className="hover:text-builderSync-text"
                >
                  Twitter
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com"
                  className="hover:text-builderSync-text"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 text-center text-builderSync-accent text-sm">
          <p>
            © 2025 builderSync |{" "}
            <Link to="/privacy" className="hover:text-builderSync-text">
              Privacy
            </Link>{" "}
            |{" "}
            <Link to="/terms" className="hover:text-builderSync-text">
              Terms
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
