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
import { requestContext } from "./core/middlewares/request-context.middleware.js";
import {
  getMetrics,
  getMetricsContentType,
  requestMetricsMiddleware,
} from "./core/observability/metrics.js";
import {
  getDependencies,
  isSystemReady,
} from "./core/health/dependency.state.js";

// --- routes imports --- //
import version1Routes from "./core/routes/v1.routes.js";

const app = express();

// If deployed behind a proxy/CDN, this ensures req.ip is derived from trusted proxy hops only.
app.set("trust proxy", config.trustProxy);

// --- Global Middlewares --- //
app.use(helmet()); // Security headers first
app.use(
  cors({
    origin: config.corsOrigins,
    credentials: true, // Required for HTTP-Only cookies
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

// Performance & Parsing
app.use(requestContext);
app.use(requestMetricsMiddleware);
app.use(compression()); // Compress response bodies
app.use(cookieParser()); // Parse cookies
app.use(express.json({ limit: "10kb" })); // Parse JSON bodies
app.use(hpp());
app.use(express.urlencoded({ extended: true, limit: "10kb" })); // Parse URL-encoded bodies

// Security & Sanitization
app.use((req, res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  if (req.params) mongoSanitize.sanitize(req.params);
  next();
}); // Data sanitization against NoSQL query injection
app.use(xssSanitizer); // Data sanitization against XSS
app.use(publicApiLimiter); // Baseline protection for all public endpoints

// Logging middleware
if (config?.env !== "test") {
  app.use(morgan("combined", { stream }));
}

// --- App Health Check Route --- //
app.get("/livez", (req, res) => {
  res.status(200).json(new ApiResponse(200, null, "vami backend is running."));
});

app.get("/readyz", (req, res) => {
  const dependencies = getDependencies();
  const ready = isSystemReady();

  res.status(ready ? 200 : 503).json(
    new ApiResponse(
      ready ? 200 : 503,
      {
        ready,
        dependencies,
      },
      ready ? "service is ready" : "service is not ready",
    ),
  );
});

app.get("/metrics", async (req, res, next) => {
  try {
    res.set("Content-Type", getMetricsContentType());
    res.send(await getMetrics());
  } catch (error) {
    next(error);
  }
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
