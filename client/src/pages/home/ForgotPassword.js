// src/pages/ForgotPassword.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    // Mock Supabase auth (replace later)
    console.log("Forgot Password Email:", email);
    setTimeout(() => {
      setIsLoading(false);
      alert("Password reset link sent! (Mock)");
      navigate("/signin");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-builderSync-dark flex font-inter">
      {/* Left Side: Building Animation */}
      <div className="hidden md:flex w-1/2 flex-col items-center justify-center bg-builderSync-card relative overflow-hidden">
        <div className="absolute inset-0 opacity-35 pointer-events-none">
          <svg
            className="w-full h-full"
            viewBox="0 0 800 800"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#888888" stopOpacity="1" />
                <stop offset="100%" stopColor="#444444" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            <g>
              {/* Ground Plane */}
              <rect
                x="0"
                y="600"
                width="800"
                height="200"
                fill="#444444"
                opacity="0.3"
                className="animate-[fade-in_2s_ease-in_forwards]"
              />
              {/* Background Building 1 */}
              <g className="animate-[fade-in_1.5s_ease-in_forwards]">
                <rect
                  x="80"
                  y="320"
                  width="140"
                  height="280"
                  fill="none"
                  stroke="#888888"
                  strokeWidth="3"
                  opacity="0.6"
                />
                <rect
                  x="100"
                  y="360"
                  width="15"
                  height="15"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-[pulse_2s_infinite]"
                />
                <rect
                  x="130"
                  y="360"
                  width="15"
                  height="15"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-[pulse_2s_infinite_0.5s]"
                />
                <path
                  d="M155 320 V300"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  className="animate-[fade-in_1s_ease-in_forwards]"
                />
              </g>
              {/* Background Building 2 */}
              <g className="animate-[fade-in_1.5s_ease-in_forwards_0.5s]">
                <rect
                  x="180"
                  y="360"
                  width="110"
                  height="240"
                  fill="none"
                  stroke="#888888"
                  strokeWidth="3"
                  opacity="0.6"
                />
                <rect
                  x="200"
                  y="400"
                  width="12"
                  height="12"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-[pulse_2s_infinite_1s]"
                />
                <rect
                  x="230"
                  y="400"
                  width="12"
                  height="12"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-[pulse_2s_infinite_1.5s]"
                />
              </g>
              {/* Main Skyscraper */}
              <g className="animate-[fade-in_1.5s_ease-in_forwards_1s]">
                <rect
                  x="280"
                  y="170"
                  width="190"
                  height="430"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="4"
                />
                {/* Windows */}
                <rect
                  x="300"
                  y="210"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-[pulse_2s_infinite]"
                />
                <rect
                  x="340"
                  y="210"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-[pulse_2s_infinite_0.5s]"
                />
                <rect
                  x="300"
                  y="250"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-[pulse_2s_infinite_1s]"
                />
                <rect
                  x="340"
                  y="250"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-[pulse_2s_infinite_1.5s]"
                />
                <rect
                  x="380"
                  y="210"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-[pulse_2s_infinite]"
                />
                {/* Balcony */}
                <rect
                  x="320"
                  y="370"
                  width="40"
                  height="10"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  opacity="0.7"
                />
                {/* Antenna */}
                <path
                  d="M380 170 V120"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="3"
                  className="animate-[fade-in_1s_ease-in_forwards]"
                />
                <circle
                  cx="380"
                  cy="120"
                  r="6"
                  fill="#888888"
                  opacity="0.6"
                  className="animate-[pulse_2s_infinite]"
                />
              </g>
              {/* Construction Crane */}
              <g className="animate-[fade-in_1.5s_ease-in_forwards_1.5s]">
                <path
                  d="M480 420 V70 H680"
                  fill="none"
                  stroke="#888888"
                  strokeWidth="5"
                />
                <path
                  d="M680 70 V140"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="4"
                  className="animate-[fade-in_1s_ease-in_forwards]"
                />
                {/* Cable */}
                <path
                  d="M680 120 L700 180"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="2"
                  className="animate-[fade-in_1s_ease-in_forwards]"
                />
                {/* Counterweight */}
                <rect
                  x="500"
                  y="70"
                  width="30"
                  height="20"
                  fill="#888888"
                  opacity="0.6"
                />
              </g>
              {/* Scaffolding */}
              <g className="animate-[fade-in_1.5s_ease-in_forwards_2s]">
                <path
                  d="M430 320 H470 V420 H430"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  opacity="0.7"
                />
                <path
                  d="M440 340 H460 M440 380 H460"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  opacity="0.7"
                />
              </g>
              {/* Workers */}
              <rect
                x="260"
                y="570"
                width="15"
                height="30"
                fill="#B0B0B0"
                opacity="0.5"
                className="animate-[fade-in_1s_ease-in_forwards]"
              />
              <rect
                x="500"
                y="570"
                width="15"
                height="30"
                fill="#B0B0B0"
                opacity="0.5"
                className="animate-[fade-in_1s_ease-in_forwards_0.5s]"
              />
              {/* Vehicle */}
              <g className="animate-[fade-in_1s_ease-in_forwards]">
                <rect
                  x="130"
                  y="620"
                  width="50"
                  height="25"
                  fill="#888888"
                  opacity="0.6"
                />
                <circle cx="150" cy="640" r="5" fill="#444444" />
                <circle cx="170" cy="640" r="5" fill="#444444" />
              </g>
              {/* Roads */}
              <path
                d="M0 600 H800 M80 650 H720"
                stroke="#444444"
                strokeWidth="6"
                className="animate-[fade-in_1s_ease-in_forwards]"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 relative animate-fade-in">
        {/* Background Blueprint Grid */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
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
        <div className="w-full max-w-sm sm:max-w-md relative z-10">
          <h1 className="text-5xl font-bold text-builderSync-text mb-10 text-center animate-slide-in">
            Forgot Password
          </h1>
          <form onSubmit={handleSubmit}>
            <div className="mb-8 animate-slide-in">
              <label className="block text-sm font-semibold text-builderSync-accent mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-4 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter your email"
                required
              />
            </div>
            {error && (
              <p className="text-center text-red-400 text-sm mb-6 animate-fade-in">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="w-full bg-builderSync-accent text-[#121212] p-4 rounded-md font-semibold hover:bg-builderSync-hover hover:shadow-lg transition duration-300 disabled:opacity-50 mt-8 animate-slide-in"
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Send Reset Link"}
            </button>
          </form>
          <div className="mt-6 text-center animate-slide-in">
            <Link
              to="/signin"
              className="text-builderSync-accent hover:text-builderSync-text text-sm transition duration-300"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
