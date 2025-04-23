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
  const [csrfToken, setCsrfToken] = useState("");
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
    if (
      !isSignUp &&
      ["first_name", "last_name", "confirmPassword"].includes(e.target.name)
    ) {
      return; // Skip validation for sign-up fields in sign-in mode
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
        console.log("Sending signup data:", {
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          password: formData.password,
        });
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
          toast.success("Verification email sent! Please check your inbox.");
          setIsSignUp(false);
          setFormData({
            first_name: "",
            last_name: "",
            email: formData.email,
            password: "",
            confirmPassword: "",
          });
        } else {
          // Set Supabase session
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
          toast.success("Signed up successfully!");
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
        // Set Supabase session
        if (response.token) {
          const { error } = await supabase.auth.setSession({
            access_token: response.token,
            refresh_token: response.refresh_token || "",
          });
          if (error)
            throw new Error("Failed to set Supabase session: " + error.message);
        }
        login(response.token, response.user);
        toast.success("Signed in successfully!");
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
      toast.error(errorMessage);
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

  return (
    <div className="min-h-screen bg-builderSync-dark flex font-inter">
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 right-6 z-20 text-builderSync-text hover:text-builderSync-accent transition-colors duration-200 animate-fade-in"
        aria-label="Close and return to landing page"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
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
      </button>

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
              <rect
                x="0"
                y="600"
                width="800"
                height="200"
                fill="#444444"
                opacity="0.3"
                className="animate-fade-in"
              />
              <g className="animate-fade-in">
                <rect
                  x="100"
                  y="300"
                  width="150"
                  height="300"
                  fill="none"
                  stroke="#888888"
                  strokeWidth="3"
                  opacity="0.6"
                />
                <rect
                  x="120"
                  y="340"
                  width="15"
                  height="15"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-pulse-slow"
                />
                <rect
                  x="150"
                  y="340"
                  width="15"
                  height="15"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-pulse-slow delay-500"
                />
                <path
                  d="M175 300 V280"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  className="animate-fade-in"
                />
              </g>
              <g className="animate-fade-in delay-500">
                <rect
                  x="200"
                  y="350"
                  width="120"
                  height="250"
                  fill="none"
                  stroke="#888888"
                  strokeWidth="3"
                  opacity="0.6"
                />
                <rect
                  x="220"
                  y="390"
                  width="12"
                  height="12"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-pulse-slow delay-1000"
                />
                <rect
                  x="250"
                  y="390"
                  width="12"
                  height="12"
                  fill="#B0B0B0"
                  opacity="0.4"
                  className="animate-pulse-slow delay-1500"
                />
              </g>
              <g className="animate-fade-in delay-1000">
                <rect
                  x="300"
                  y="150"
                  width="200"
                  height="450"
                  fill="none"
                  stroke="url(#glow)"
                  strokeWidth="4"
                />
                <rect
                  x="320"
                  y="190"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-pulse-slow"
                />
                <rect
                  x="360"
                  y="190"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-pulse-slow delay-500"
                />
                <rect
                  x="320"
                  y="230"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-pulse-slow delay-1000"
                />
                <rect
                  x="360"
                  y="230"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-pulse-slow delay-1500"
                />
                <rect
                  x="400"
                  y="190"
                  width="20"
                  height="20"
                  fill="#B0B0B0"
                  opacity="0.5"
                  className="animate-pulse-slow"
                />
                <rect
                  x="340"
                  y="350"
                  width="40"
                  height="10"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  opacity="0.7"
                />
                <path
                  d="M400 150 V100"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="3"
                  className="animate-fade-in"
                />
                <circle
                  cx="400"
                  cy="100"
                  r="6"
                  fill="#888888"
                  opacity="0.6"
                  className="animate-pulse-slow"
                />
              </g>
              <g className="animate-fade-in delay-1500">
                <path
                  d="M500 400 V50 H700"
                  fill="none"
                  stroke="#888888"
                  strokeWidth="5"
                />
                <path
                  d="M700 50 V120"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="4"
                  className="animate-sway-slow"
                />
                <path
                  d="M700 100 L720 160"
                  fill="none"
                  stroke="#444444"
                  strokeWidth="2"
                  className="animate-sway-slow"
                />
                <rect
                  x="520"
                  y="50"
                  width="30"
                  height="20"
                  fill="#888888"
                  opacity="0.6"
                />
              </g>
              <g className="animate-fade-in delay-2000">
                <path
                  d="M450 300 H490 V400 H450"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  opacity="0.7"
                />
                <path
                  d="M460 320 H480 M460 360 H480"
                  fill="none"
                  stroke="#B0B0B0"
                  strokeWidth="2"
                  opacity="0.7"
                />
              </g>
              <rect
                x="280"
                y="570"
                width="15"
                height="30"
                fill="#B0B0B0"
                opacity="0.5"
                className="animate-fade-in"
              />
              <rect
                x="520"
                y="570"
                width="15"
                height="30"
                fill="#B0B0B0"
                opacity="0.5"
                className="animate-fade-in delay-500"
              />
              <g className="animate-move-vehicle">
                <rect
                  x="150"
                  y="620"
                  width="50"
                  height="25"
                  fill="#888888"
                  opacity="0.6"
                />
                <circle cx="170" cy="640" r="5" fill="#444444" />
                <circle cx="190" cy="640" r="5" fill="#444444" />
              </g>
              <path
                d="M0 600 H800 M100 650 H700"
                stroke="#444444"
                strokeWidth="6"
                className="animate-fade-in"
              />
            </g>
          </svg>
        </div>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 relative animate-fade-in">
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
            {isSignUp ? "Join builderSync" : "Welcome Back"}
          </h1>
          <div className="flex justify-center mb-12 relative animate-slide-in">
            <div className="bg-builderSync-card rounded-full p-1 w-fit mx-auto shadow-lg">
              <button
                className={`px-8 py-2 text-sm font-semibold rounded-full transition relative z-10 ${
                  !isSignUp
                    ? "bg-builderSync-accent text-[#121212]"
                    : "text-builderSync-accent hover:text-builderSync-text"
                }`}
                onClick={() => toggleSignUpMode(false)}
                type="button"
              >
                Sign In
              </button>
              <button
                className={`px-8 py-2 text-sm font-semibold rounded-full transition relative z-10 ${
                  isSignUp
                    ? "bg-builderSync-accent text-[#121212]"
                    : "text-builderSync-accent hover:text-builderSync-text"
                }`}
                onClick={() => toggleSignUpMode(true)}
                type="button"
              >
                Sign Up
              </button>
            </div>
          </div>
          <form onSubmit={handleSubmit} noValidate>
            {isSignUp && (
              <>
                <div className="mb-8 animate-slide-in">
                  <label
                    className="block text-sm font-semibold text-builderSync-accent mb-2"
                    htmlFor="first_name"
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-full p-4 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                    placeholder="Enter your first name"
                    required
                    minLength={2}
                    maxLength={50}
                    autoComplete="given-name"
                  />
                </div>
                <div className="mb-8 animate-slide-in animation-delay-100">
                  <label
                    className="block text-sm font-semibold text-builderSync-accent mb-2"
                    htmlFor="last_name"
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-full p-4 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                    placeholder="Enter your last name"
                    required
                    minLength={2}
                    maxLength={50}
                    autoComplete="family-name"
                  />
                </div>
              </>
            )}
            <div className="mb-8 animate-slide-in animation-delay-200">
              <label
                className="block text-sm font-semibold text-builderSync-accent mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full p-4 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter your email"
                required
                autoComplete={isSignUp ? "email" : "username"}
              />
            </div>
            <div className="mb-8 animate-slide-in animation-delay-300">
              <label
                className="block text-sm font-semibold text-builderSync-accent mb-2"
                htmlFor="password"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full p-4 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                placeholder="Enter your password"
                required
                minLength={isSignUp ? 6 : 1}
                autoComplete={isSignUp ? "new-password" : "current-password"}
              />
              {isSignUp && formData.password && (
                <div
                  className="mt-2 animate-slide-in animation-delay-400"
                  aria-live="polite"
                >
                  <div
                    className="flex gap-1 mb-1"
                    role="meter"
                    aria-label={`Password strength: ${
                      passwordStrength + 1
                    } out of 5`}
                  >
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full ${
                          i < passwordStrength + 1
                            ? getStrengthColor()
                            : "bg-gray-600"
                        }`}
                      ></div>
                    ))}
                  </div>
                  {passwordFeedback && (
                    <p className="text-xs text-yellow-400 mt-1">
                      {passwordFeedback}
                    </p>
                  )}
                </div>
              )}
            </div>
            {isSignUp && (
              <div className="mb-8 animate-slide-in animation-delay-400">
                <label
                  className="block text-sm font-semibold text-builderSync-accent mb-2"
                  htmlFor="confirmPassword"
                >
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full p-4 bg-[#252525] border border-builderSync-border text-builderSync-text rounded-md focus:outline-none focus:border-builderSync-accent transition duration-200"
                  placeholder="Confirm your password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>
            )}
            {error && (
              <p
                className="text-center text-red-400 text-sm mb-6 animate-fade-in p-3 bg-red-900/20 rounded-md border border-red-900/30"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              className="w-full bg-builderSync-accent text-[#121212] p-4 rounded-md font-semibold hover:bg-builderSync-hover hover:shadow-lg transition duration-200 disabled:opacity-50 mt-8 animate-slide-in"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#121212]"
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
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </>
              ) : isSignUp ? (
                "Sign Up"
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          {isSignUp || (
            <div className="mt-6 text-center animate-slide-in">
              <Link
                to="/forgot-password"
                className="text-builderSync-accent hover:text-builderSync-text text-sm transition duration-200"
              >
                Forgot Password?
              </Link>
            </div>
          )}
          {isSignUp && (
            <div className="mt-6 text-center text-xs text-builderSync-text/60 animate-slide-in">
              By signing up, you agree to our
              <Link
                to="/terms"
                className="text-builderSync-accent hover:text-builderSync-text mx-1"
              >
                Terms of Service
              </Link>
              and
              <Link
                to="/privacy"
                className="text-builderSync-accent hover:text-builderSync-text mx-1"
              >
                Privacy Policy
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignIn;
