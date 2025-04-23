const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const csurf = require("csurf");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const companyRoutes = require("./routes/companyRoutes");
const projectRoutes = require("./routes/projectRoutes");
const profileRoutes = require("./routes/profileRoutes");
const apartmentRoutes = require("./routes/apartmentRoutes");

const app = express();

// Validate required environment variables
const requiredEnvVars = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_KEY",
  "SUPABASE_JWT_SECRET",
];

requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    console.error(`Missing required environment variable: ${varName}`);
    if (process.env.NODE_ENV === "production") {
      throw new Error(`Missing required environment variable: ${varName}`);
    }
  }
});

// Security headers
app.use(helmet());

// Request logging
app.use(morgan("dev"));

// CORS Configuration
const corsOptions = {
  origin:
    process.env.NODE_ENV === "production"
      ? [process.env.FRONTEND_URL]
      : ["http://localhost:3000"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
  credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// Body Parsing
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());

// Rate limiting for auth routes (production only)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { error: "Too many login attempts, please try again later" },
});

// CSRF protection for non-GET routes
if (process.env.NODE_ENV === "production") {
  app.use(
    csurf({
      cookie: {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
      },
    })
  );
  app.get("/api/csrf-token", (req, res) => {
    res.json({ csrfToken: req.csrfToken() });
  });
} else {
  app.get("/api/csrf-token", (req, res) => {
    res.json({ csrfToken: "dev-mode" });
  });
}

// Routes
if (process.env.NODE_ENV === "production") {
  app.use("/api/admin/auth", authLimiter, adminAuthRoutes);
} else {
  app.use("/api/admin/auth", adminAuthRoutes);
}
app.use("/api/admin/company", companyRoutes);
app.use("/api/admin/projects", projectRoutes);
app.use("/api/admin/profile", profileRoutes);
app.use("/api/admin/floors", apartmentRoutes);

// Error Handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.code === "EBADCSRFTOKEN") {
    return res
      .status(403)
      .json({
        error: "Invalid CSRF token. Please refresh the page and try again.",
      });
  }
  res.status(500).json({ error: "Something went wrong!" });
});

module.exports = app;
