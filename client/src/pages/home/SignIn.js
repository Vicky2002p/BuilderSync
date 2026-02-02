// src/pages/SignIn.jsx
import { useState, useRef, useContext, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { signin, signup } from "../../utils/api";
import { UserContext } from "../../App";
import { supabase } from "../../utils/supabaseClient";
import { zxcvbn, zxcvbnOptions } from "@zxcvbn-ts/core";
import * as zxcvbnCommonPackage from "@zxcvbn-ts/language-common";
import * as zxcvbnEnPackage from "@zxcvbn-ts/language-en";

// Initialize password strength checker
const options = {
  translations: zxcvbnEnPackage.translations,
  graphs: zxcvbnCommonPackage.adjacencyGraphs,
  dictionary: {
    ...zxcvbnCommonPackage.dictionary,
    ...zxcvbnEnPackage.dictionary,
  },
};
zxcvbnOptions.setOptions(options);

const SignIn = () => {
  const { login, isAuthenticated } = useContext(UserContext);
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordFeedback, setPasswordFeedback] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");
  const [focusedField, setFocusedField] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const isSubmitting = useRef(false);
  const toastTimeoutRef = useRef(null);

  // Fetch CSRF token in production
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      fetch(`${process.env.REACT_APP_API_URL}/api/csrf-token`, {
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => setCsrfToken(data.csrfToken))
        .catch((err) => console.error("Failed to fetch CSRF token:", err));
    }
  }, []);

  // Redirect authenticated users
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || "/projects";
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  // Check password strength for sign-up
  useEffect(() => {
    if (isSignUp && formData.password) {
      const result = zxcvbn(formData.password, [
        formData.first_name,
        formData.last_name,
        formData.email,
      ]);
      setPasswordStrength(result.score);
      setPasswordFeedback(
        result.feedback.warning ||
          (result.score < 3
            ? "Consider a stronger password"
            : result.score === 3
            ? "Good password!"
            : "Excellent password!")
      );
    } else {
      setPasswordStrength(0);
      setPasswordFeedback("");
    }
  }, [
    formData.password,
    isSignUp,
    formData.first_name,
    formData.last_name,
    formData.email,
  ]);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleBlur = (e) => {
    setFocusedField("");
    if (
      !isSignUp &&
      ["first_name", "last_name", "confirmPassword"].includes(e.target.name)
    ) {
      return;
    }
    const { name, value } = e.target;
    if (name === "email" && value && !validateEmail(value)) {
      setError("Please enter a valid email address");
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = setTimeout(() => {
        toast.error("Please enter a valid email address");
      }, 100);
    } else if (name === "first_name" && isSignUp && value.trim().length < 2) {
      setError("First name is too short");
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = setTimeout(() => {
        toast.error("First name is too short");
      }, 100);
    } else if (name === "last_name" && isSignUp && value.trim().length < 2) {
      setError("Last name is too short");
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = setTimeout(() => {
        toast.error("Last name is too short");
      }, 100);
    } else if (name === "password" && isSignUp && value.length < 6) {
      setError("Password must be at least 6 characters");
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = setTimeout(() => {
        toast.error("Password must be at least 6 characters");
      }, 100);
    } else if (
      name === "confirmPassword" &&
      isSignUp &&
      value !== formData.password
    ) {
      setError("Passwords don't match!");
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = setTimeout(() => {
        toast.error("Passwords don't match!");
      }, 100);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setError("");
    setIsLoading(true);

    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address");
      toast.error("Please enter a valid email address");
      setIsLoading(false);
      isSubmitting.current = false;
      return;
    }

    if (isSignUp) {
      if (formData.password.length < 6) {
        setError("Password must be at least 6 characters");
        toast.error("Password must be at least 6 characters");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }
      if (passwordStrength < 2) {
        setError("Please use a stronger password");
        toast.error("Please use a stronger password");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords don't match!");
        toast.error("Passwords don't match!");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }
      if (formData.first_name.trim().length < 2) {
        setError("First name is too short");
        toast.error("First name is too short");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }
      if (formData.last_name.trim().length < 2) {
        setError("Last name is too short");
        toast.error("Last name is too short");
        setIsLoading(false);
        isSubmitting.current = false;
        return;
      }
    }

    try {
      const headers = { "Content-Type": "application/json" };
      if (process.env.NODE_ENV === "production") {
        if (!csrfToken) {
          throw new Error("CSRF token not available");
        }
        headers["X-CSRF-Token"] = csrfToken;
      }

      if (isSignUp) {
        const response = await signup(
          {
            first_name: formData.first_name.trim(),
            last_name: formData.last_name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          },
          headers
        );

        if (response.verificationSent) {
          toast.success("Verification email sent! Please check your inbox.", {
            duration: 5000,
            icon: "📧",
          });
          setIsSignUp(false);
          setFormData({
            first_name: "",
            last_name: "",
            email: formData.email,
            password: "",
            confirmPassword: "",
          });
        } else {
          if (response.token) {
            const { error } = await supabase.auth.setSession({
              access_token: response.token,
              refresh_token: response.refresh_token || "",
            });
            if (error)
              throw new Error(
                "Failed to set Supabase session: " + error.message
              );
          }
          login(response.token, response.user);
          toast.success("Welcome to builderSync! 🎉", { duration: 3000 });
          navigate("/projects");
        }
      } else {
        const response = await signin(
          {
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          },
          headers
        );
        if (response.token) {
          const { error } = await supabase.auth.setSession({
            access_token: response.token,
            refresh_token: response.refresh_token || "",
          });
          if (error)
            throw new Error("Failed to set Supabase session: " + error.message);
        }
        login(response.token, response.user);
        toast.success("Welcome back! 👋", { duration: 3000 });
        const from = location.state?.from?.pathname || "/projects";
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error("Authentication error:", err);
      let errorMessage = isSignUp ? "Sign-up failed" : "Sign-in failed";
      if (err.cause?.code === "user_already_exists") {
        errorMessage = "An account with this email already exists";
      } else if (err.cause?.code === "invalid_credentials") {
        errorMessage = "Invalid email or password";
      } else if (
        err.cause?.code === "profile_insert_error" &&
        err.message.includes("adminprofiles_user_id_key")
      ) {
        errorMessage = "An account with this email already exists";
      } else if (err.cause?.error?.includes("Email not confirmed")) {
        errorMessage = "Please verify your email before signing in";
      } else if (err.cause?.code === "invalid_csrf") {
        errorMessage = "Invalid CSRF token. Please refresh the page.";
      } else {
        errorMessage = err.message || errorMessage;
      }
      setError(errorMessage);
      toast.error(errorMessage, { duration: 4000 });
    } finally {
      setIsLoading(false);
      isSubmitting.current = false;
    }
  };

  const toggleSignUpMode = (mode) => {
    setIsSignUp(mode);
    setError("");
    setPasswordStrength(0);
    setPasswordFeedback("");
    setFormData({
      first_name: "",
      last_name: "",
      email: mode ? formData.email : "",
      password: "",
      confirmPassword: "",
    });
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
  };

  const getStrengthColor = () => {
    if (passwordStrength === 0) return "bg-red-500";
    if (passwordStrength === 1) return "bg-orange-500";
    if (passwordStrength === 2) return "bg-yellow-500";
    if (passwordStrength === 3) return "bg-green-400";
    return "bg-green-500";
  };

  const getStrengthLabel = () => {
    const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
    return labels[passwordStrength] || "Very Weak";
  };

  return (
    <div className="min-h-screen bg-builderSync-dark flex font-inter relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-builderSync-accent/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-builderSync-hover/5 rounded-full blur-3xl animate-float-delayed"></div>
      </div>

      {/* Close button */}
      <Link
        to="/"
        className="absolute top-6 right-6 z-20 group"
        aria-label="Return to home"
      >
        <div className="w-12 h-12 rounded-full bg-builderSync-card border border-builderSync-border hover:border-builderSync-accent flex items-center justify-center transition-all duration-300 hover:scale-110 hover:rotate-90">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-builderSync-text group-hover:text-builderSync-accent transition-colors duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
      </Link>

      {/* Left side - Illustration */}
      <div className="hidden lg:flex w-1/2 flex-col items-center justify-center bg-builderSync-card relative overflow-hidden">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-builderSync-accent/10 via-transparent to-builderSync-hover/10"></div>
        
        {/* Industrial animation */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <svg
            className="w-full h-full"
            viewBox="0 0 800 800"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="glow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff7f50" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#ffb347" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            <g>
              {/* Ground */}
              <rect
                x="0"
                y="650"
                width="800"
                height="150"
                fill="#3c3c3e"
                opacity="0.3"
              />
              
              {/* Buildings with animation */}
              <g className="animate-draw-blueprint">
                <rect
                  x="100"
                  y="350"
                  width="150"
                  height="300"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="2"
                  strokeDasharray="900"
                />
                {[0, 1, 2, 3].map((row) =>
                  [0, 1].map((col) => (
                    <rect
                      key={`w1-${row}-${col}`}
                      x={120 + col * 50}
                      y={380 + row * 60}
                      width="25"
                      height="30"
                      fill="#ff7f50"
                      opacity="0.3"
                      className={`animate-pulse-slow delay-${col * 500}`}
                    />
                  ))
                )}
              </g>

              <g className="animate-draw-blueprint delay-500">
                <rect
                  x="300"
                  y="200"
                  width="200"
                  height="450"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="3"
                  strokeDasharray="1300"
                />
                {[0, 1, 2, 3, 4, 5].map((row) =>
                  [0, 1, 2].map((col) => (
                    <rect
                      key={`w2-${row}-${col}`}
                      x={320 + col * 55}
                      y={230 + row * 65}
                      width="30"
                      height="35"
                      fill="#ff7f50"
                      opacity="0.4"
                      className={`animate-pulse-slow delay-${(row + col) * 200}`}
                    />
                  ))
                )}
                {/* Antenna */}
                <line
                  x1="400"
                  y1="200"
                  x2="400"
                  y2="150"
                  stroke="url(#glow)"
                  strokeWidth="3"
                  className="animate-sway-slow"
                />
                <circle
                  cx="400"
                  cy="150"
                  r="8"
                  fill="#ff7f50"
                  opacity="0.6"
                  className="animate-pulse-slow"
                />
              </g>

              {/* Crane */}
              <g className="animate-draw-blueprint delay-1000">
                <path
                  d="M550 450 V150 H750"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="4"
                  strokeDasharray="850"
                />
                <path
                  d="M750 150 V230"
                  fill="none"
                  stroke="#ffb347"
                  strokeWidth="3"
                  className="animate-crane"
                />
                <rect
                  x="570"
                  y="150"
                  width="35"
                  height="25"
                  fill="#ff7f50"
                  opacity="0.7"
                />
                <line
                  x1="750"
                  y1="200"
                  x2="770"
                  y2="280"
                  stroke="#3c3c3e"
                  strokeWidth="2"
                  className="animate-sway-slow"
                />
              </g>

              {/* Vehicle */}
              <g className="animate-move-vehicle">
                <rect
                  x="150"
                  y="665"
                  width="60"
                  height="30"
                  fill="#ff7f50"
                  rx="3"
                  opacity="0.6"
                />
                <circle cx="170" cy="690" r="6" fill="#3c3c3e" />
                <circle cx="195" cy="690" r="6" fill="#3c3c3e" />
              </g>

              {/* Road */}
              <path
                d="M0 650 H800"
                stroke="#3c3c3e"
                strokeWidth="4"
                opacity="0.5"
              />
            </g>
          </svg>
        </div>

        {/* Content overlay */}
        <div className="relative z-10 text-center px-12 max-w-lg">
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-builderSync-accent to-builderSync-hover rounded-xl flex items-center justify-center font-bold text-builderSync-dark text-2xl shadow-lg">
              B
            </div>
            <span className="text-3xl font-bold">builderSync</span>
          </div>
          
          <h2 className="text-4xl font-black mb-6 leading-tight">
            {isSignUp ? "Start Building Today" : "Welcome Back, Builder"}
          </h2>
          
          <p className="text-lg text-builderSync-text/70 leading-relaxed mb-8">
            {isSignUp
              ? "Join thousands of construction professionals transforming their projects with AI-powered tools and real-time collaboration."
              : "Access your projects, collaborate with your team, and manage construction workflows in one powerful platform."}
          </p>

          {/* Feature highlights */}
          <div className="grid grid-cols-3 gap-4 mt-12">
            {[
              { icon: "📊", label: "Analytics" },
              { icon: "🏗️", label: "3D Models" },
              { icon: "🤝", label: "Collaborate" },
            ].map((feature, index) => (
              <div
                   key={index}
                className="bg-builderSync-dark/50 backdrop-blur-sm rounded-xl p-4 border border-builderSync-border hover:border-builderSync-accent transition-all duration-300 hover:scale-105"
              >
                <div className="text-3xl mb-2">{feature.icon}</div>
                <div className="text-sm font-semibold">{feature.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 relative">
        {/* Grid background */}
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

        <div className="w-full max-w-md relative z-10">
          {/* Logo for mobile */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-builderSync-accent to-builderSync-hover rounded-xl flex items-center justify-center font-bold text-builderSync-dark text-xl shadow-lg">
              B
            </div>
            <span className="text-2xl font-bold">builderSync</span>
          </div>

          {/* Header */}
          <div className="text-center mb-8 animate-slide-in">
            <h1 className="text-4xl sm:text-5xl font-black mb-3">
              {isSignUp ? "Create Account" : "Sign In"}
            </h1>
            <p className="text-builderSync-text/70">
              {isSignUp
                ? "Start your 14-day free trial"
                : "Welcome back! Please enter your details"}
            </p>
          </div>

          {/* Toggle buttons */}
          <div className="flex justify-center mb-10 animate-slide-in [animation-delay:100ms]">
            <div className="inline-flex bg-builderSync-card rounded-xl p-1.5 border border-builderSync-border shadow-lg">
              <button
                className={`relative px-8 py-3 text-sm font-bold rounded-lg transition-all duration-300 ${
                  !isSignUp
                    ? "text-builderSync-dark"
                    : "text-builderSync-text hover:text-builderSync-accent"
                }`}
                onClick={() => toggleSignUpMode(false)}
                type="button"
              >
                {!isSignUp && (
                  <div className="absolute inset-0 bg-gradient-to-r from-builderSync-accent to-builderSync-hover rounded-lg"></div>
                )}
                <span className="relative z-10">Sign In</span>
              </button>
              <button
                className={`relative px-8 py-3 text-sm font-bold rounded-lg transition-all duration-300 ${
                  isSignUp
                    ? "text-builderSync-dark"
                    : "text-builderSync-text hover:text-builderSync-accent"
                }`}
                onClick={() => toggleSignUpMode(true)}
                type="button"
              >
                {isSignUp && (
                  <div className="absolute inset-0 bg-gradient-to-r from-builderSync-accent to-builderSync-hover rounded-lg"></div>
                )}
                <span className="relative z-10">Sign Up</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Name fields for signup */}
            {isSignUp && (
              <div className="grid grid-cols-2 gap-4 animate-slide-in [animation-delay:200ms]">
                <div>
                  <label
                    className="block text-sm font-bold text-builderSync-text mb-2"
                    htmlFor="first_name"
                  >
                    First Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="first_name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("first_name")}
                      onBlur={handleBlur}
                      className={`w-full px-4 py-3.5 bg-builderSync-card border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                        focusedField === "first_name"
                          ? "border-builderSync-accent shadow-lg shadow-builderSync-accent/20"
                          : "border-builderSync-border hover:border-builderSync-accent/50"
                      }`}
                      placeholder="John"
                      required
                      minLength={2}
                      maxLength={50}
                      autoComplete="given-name"
                    />
                    {formData.first_name.length >= 2 && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <svg
                          className="w-5 h-5 text-green-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    className="block text-sm font-bold text-builderSync-text mb-2"
                    htmlFor="last_name"
                  >
                    Last Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="last_name"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("last_name")}
                      onBlur={handleBlur}
                      className={`w-full px-4 py-3.5 bg-builderSync-card border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                        focusedField === "last_name"
                          ? "border-builderSync-accent shadow-lg shadow-builderSync-accent/20"
                          : "border-builderSync-border hover:border-builderSync-accent/50"
                      }`}
                      placeholder="Doe"
                      required
                      minLength={2}
                      maxLength={50}
                      autoComplete="family-name"
                    />
                    {formData.last_name.length >= 2 && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <svg
                          className="w-5 h-5 text-green-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Email field */}
            <div className="animate-slide-in [animation-delay:300ms]">
              <label
                className="block text-sm font-bold text-builderSync-text mb-2"
                htmlFor="email"
              >
                Email Address
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-builderSync-text/50">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                    />
                  </svg>
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField("email")}
                  onBlur={handleBlur}
                  className={`w-full pl-12 pr-4 py-3.5 bg-builderSync-card border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                    focusedField === "email"
                      ? "border-builderSync-accent shadow-lg shadow-builderSync-accent/20"
                      : "border-builderSync-border hover:border-builderSync-accent/50"
                  }`}
                  placeholder="you@company.com"
                  required
                  autoComplete={isSignUp ? "email" : "username"}
                />
                {formData.email && validateEmail(formData.email) && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <svg
                      className="w-5 h-5 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Password field */}
            <div className="animate-slide-in [animation-delay:400ms]">
              <label
                className="block text-sm font-bold text-builderSync-text mb-2"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-builderSync-text/50">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField("password")}
                  onBlur={handleBlur}
                  className={`w-full pl-12 pr-12 py-3.5 bg-builderSync-card border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                    focusedField === "password"
                      ? "border-builderSync-accent shadow-lg shadow-builderSync-accent/20"
                      : "border-builderSync-border hover:border-builderSync-accent/50"
                  }`}
                  placeholder="••••••••"
                  required
                  minLength={isSignUp ? 6 : 1}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-builderSync-text/50 hover:text-builderSync-accent transition-colors duration-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>

              {/* Password strength indicator */}
              {isSignUp && formData.password && (
                <div className="mt-3 space-y-2 animate-slide-in" aria-live="polite">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-builderSync-text/70">
                      Password Strength:
                    </span>
                    <span
                      className={`font-bold ${
                        passwordStrength < 2
                          ? "text-red-400"
                          : passwordStrength < 4
                          ? "text-yellow-400"
                          : "text-green-400"
                      }`}
                    >
                      {getStrengthLabel()}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                          i < passwordStrength + 1
                            ? getStrengthColor()
                            : "bg-builderSync-border"
                        }`}
                      ></div>
                    ))}
                  </div>
                  {passwordFeedback && (
                    <p className="text-xs text-builderSync-text/60 flex items-start gap-2">
                      <svg
                        className="w-4 h-4 flex-shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {passwordFeedback}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Confirm password field */}
            {isSignUp && (
              <div className="animate-slide-in [animation-delay:500ms]">
                <label
                  className="block text-sm font-bold text-builderSync-text mb-2"
                  htmlFor="confirmPassword"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-builderSync-text/50">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("confirmPassword")}
                    onBlur={handleBlur}
                    className={`w-full pl-12 pr-12 py-3.5 bg-builderSync-card border-2 rounded-xl text-builderSync-text transition-all duration-300 focus:outline-none ${
                      focusedField === "confirmPassword"
                        ? "border-builderSync-accent shadow-lg shadow-builderSync-accent/20"
                        : "border-builderSync-border hover:border-builderSync-accent/50"
                    }`}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-builderSync-text/50 hover:text-builderSync-accent transition-colors duration-200"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                  {formData.confirmPassword &&
                    formData.password === formData.confirmPassword && (
                      <div className="absolute right-12 top-1/2 -translate-y-1/2">
                        <svg
                          className="w-5 h-5 text-green-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div
                className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl animate-fade-in"
                role="alert"
              >
                <svg
                  className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5"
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
                <p className="text-sm text-red-400 font-medium">{error}</p>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              className="relative w-full group overflow-hidden bg-gradient-to-r from-builderSync-accent to-builderSync-hover text-builderSync-dark py-4 rounded-xl font-bold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-builderSync-accent/50 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 animate-slide-in [animation-delay:600ms]"
              disabled={isLoading}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-builderSync-hover to-builderSync-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center justify-center gap-3">
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle                         className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    {isSignUp ? "Create Account" : "Sign In"}
                    <svg
                      className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Forgot password link */}
          {!isSignUp && (
            <div className="mt-6 text-center animate-slide-in [animation-delay:700ms]">
              <Link
                to="/forgot-password"
                className="text-sm text-builderSync-accent hover:text-builderSync-hover transition-colors duration-200 font-semibold inline-flex items-center gap-2 group"
              >
                Forgot your password?
                <svg
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200"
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
              </Link>
            </div>
          )}

          {/* Terms and privacy for signup */}
          {isSignUp && (
            <div className="mt-6 text-center text-xs text-builderSync-text/60 animate-slide-in [animation-delay:700ms]">
              By creating an account, you agree to our{" "}
              <Link
                to="/terms"
                className="text-builderSync-accent hover:text-builderSync-hover font-semibold transition-colors duration-200"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                to="/privacy"
                className="text-builderSync-accent hover:text-builderSync-hover font-semibold transition-colors duration-200"
              >
                Privacy Policy
              </Link>
            </div>
          )}

          {/* Social proof */}
          <div className="mt-8 pt-8 border-t border-builderSync-border animate-slide-in [animation-delay:800ms]">
            <div className="flex items-center justify-center gap-8 text-xs text-builderSync-text/60">
              <div className="flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-builderSync-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <span className="font-semibold">SSL Secured</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-builderSync-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <span className="font-semibold">GDPR Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-builderSync-accent"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span className="font-semibold">SOC 2 Certified</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;