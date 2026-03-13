// --- packages import --- //
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import compression from "compression";
import cookieParser from "cookie-parser";
import hpp from "hpp";

// --- local imports --- //
import { globalErrorHandler } from "./core/middlewares/error.middleware.js";
import { publicApiLimiter } from "./core/middlewares/rate-limit/index.js";
import AppError from "./core/utils/AppError.js";
import config from "./core/config/env.config.js";
import { stream } from "./core/utils/logger.js";
import ApiResponse from "./core/utils/ApiResponse.js";
import { xssSanitizer } from "./core/middlewares/xss.middleware.js";

// --- routes imports --- //
import version1Routes from "./core/routes/v1.routes.js";

const app = express();

// If deployed behind a proxy/CDN, this ensures req.ip is derived from trusted proxy hops only.
app.set("trust proxy", config.trustProxy);

// --- Global Middlewares --- //
app.use(helmet()); // Security headers first
app.use(
  cors({
    origin:
      config.env === "production"
        ? ["https://vami.com", "https://www.vami.com"]
        : ["http://localhost:5173", "http://localhost:3000"],
    credentials: true, // Required for HTTP-Only cookies
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

// Performance & Parsing
app.use(compression()); // Compress response bodies
app.use(cookieParser()); // Parse cookies
app.use(express.json({ limit: "10kb" })); // Parse JSON bodies
app.use(hpp());
app.use(express.urlencoded({ extended: true, limit: "10kb" })); // Parse URL-encoded bodies

// Security & Sanitization
app.use(mongoSanitize()); // Data sanitization against NoSQL query injection
app.use(xssSanitizer); // Data sanitization against XSS
app.use(publicApiLimiter); // Baseline protection for all public endpoints

// Logging middleware for development only
if (config?.env === "development") {
  app.use(morgan("combined", { stream }));
}

// --- App Health Check Route --- //
app.get("/health", (req, res) => {
  res.status(200).json(new ApiResponse(200, null, "vami backend is running."));
});

// --- Mount API Routes --- //
app.use("/api/v1", version1Routes);

// --- Unhandled Route Fallback (404) --- //
app.use((req, res, next) => {
  next(
    new AppError(
      `Cannot find ${req.originalUrl} on this server!`,
      404,
      "ROUTE_NOT_FOUND",
    ),
  );
});

// --- THE GLOBAL ERROR HANDLER --- //
app.use(globalErrorHandler);

export default app;
