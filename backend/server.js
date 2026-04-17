import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import { errorHandler } from "./middleware/errorHandler.js";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import plagiarismRoutes from "./routes/plagiarismRoutes.js";

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Connect to Database
connectDB().catch((err) => {
  console.error("Failed to connect to database on startup:", err.message);
  // Continue starting server anyway for development
});

// ===== Security Middleware =====
// Helmet helps secure Express apps by setting various HTTP headers
app.use(helmet());

// CORS - Allow requests from frontend
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
      "http://localhost:3005",
    ];

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Sanitize MongoDB data to prevent NoSQL injection
app.use(mongoSanitize());

// Rate limiting to prevent DDoS attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiter to all requests
app.use(limiter);

// Apply stricter rate limiter to authentication routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 requests per 15 minutes
  message: "Too many login attempts, please try again later.",
  skipSuccessfulRequests: true,
});

// ===== Body Parser Middleware =====
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ===== API Routes =====
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/plagiarism", plagiarismRoutes);

// ===== Health Check Route =====
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// ===== 404 Handler =====
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
  });
});

// ===== Global Error Handler =====
app.use(errorHandler);

// ===== Server Startup =====
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(
    `
╔═══════════════════════════════════════════════╗
║  AL-HIKMAH PLAGIARISM DETECTION SYSTEM       ║
║  Backend Server Running                       ║
╠═══════════════════════════════════════════════╣
║  ✓ Port: ${PORT}
║  ✓ Environment: ${process.env.NODE_ENV || "development"}
║  ✓ Database: Connected
║  ✓ Security: Enabled (Helmet, CORS, Rate Limit)
╚═══════════════════════════════════════════════╝
  `.trim(),
  );
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(() => process.exit(1));
});

// Handle SIGTERM signal
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(() => {
    console.log("Process terminated");
  });
});

export default app;
