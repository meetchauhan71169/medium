// --- packages import --- //
import dotenv from "dotenv";
import path from "path";

const toPositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const toBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;

  const normalized = String(value).toLowerCase().trim();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;

  return fallback;
};

const toArray = (value, fallback = []) => {
  if (!value) return fallback;
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const parseTrustProxy = (value, environment) => {
  if (value === undefined || value === "") {
    // In production we generally run behind a reverse proxy (Nginx/ELB/Cloudflare).
    return environment === "production" ? 1 : false;
  }

  if (value === "true") return true;
  if (value === "false") return false;

  const asNumber = Number.parseInt(value, 10);
  if (Number.isFinite(asNumber)) return asNumber;

  // Supports values like loopback, linklocal, uniquelocal.
  return value;
};

// Determine which .env file to load
const environment = process.env.NODE_ENV || "development";
dotenv.config({ path: path.resolve(process.cwd(), `.env.${environment}`) });

const requiredVariables = [
  "MONGO_URI",
  "PORT",
  "JWT_SECRET",
  "JWT_REFRESH_SECRET",
  "JWT_EXPIRES_IN",
  "JWT_REFRESH_EXPIRES_IN",
  "JWT_COOKIE_EXPIRES_IN",
];
const missingVariables = requiredVariables.filter(
  (variable) => !process.env[variable],
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required env variables in .env.${environment}: ${missingVariables.join(", ")}`,
  );
}

const config = Object.freeze({
  env: environment,
  serviceName: process.env.SERVICE_NAME || "vami-backend",
  version: process.env.SERVICE_VERSION || "1.0.0",
  port: parseInt(process.env.PORT, 10) || 5000,
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY, environment),
  gracefulShutdownTimeoutMs: toPositiveInt(
    process.env.GRACEFUL_SHUTDOWN_TIMEOUT_MS,
    10000,
  ),
  corsOrigins:
    environment === "production"
      ? toArray(process.env.CORS_ORIGINS, ["https://vami.com", "https://www.vami.com"])
      : toArray(process.env.CORS_ORIGINS, [
          "http://localhost:5173",
          "http://localhost:3000",
        ]),
  internalApiKey: process.env.INTERNAL_API_KEY || "",
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN,
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    jwtCookieExpiresInDays: toPositiveInt(process.env.JWT_COOKIE_EXPIRES_IN, 7),
  },
  database: {
    uri: process.env.MONGO_URI,
    redisUri: process.env.REDIS_URI || "redis://localhost:6379",
    mongoServerSelectionTimeoutMs: toPositiveInt(
      process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS,
      5000,
    ),
    mongoMaxPoolSize: toPositiveInt(process.env.MONGO_MAX_POOL_SIZE, 50),
    mongoMinPoolSize: toPositiveInt(process.env.MONGO_MIN_POOL_SIZE, 5),
    redisConnectTimeoutMs: toPositiveInt(
      process.env.REDIS_CONNECT_TIMEOUT_MS,
      4000,
    ),
    redisRequired: toBoolean(process.env.REDIS_REQUIRED, false),
  },
  queue: {
    prefix: process.env.QUEUE_PREFIX || "vami",
    defaultJobAttempts: toPositiveInt(process.env.QUEUE_DEFAULT_ATTEMPTS, 5),
    backoffMs: toPositiveInt(process.env.QUEUE_BACKOFF_MS, 2000),
  },
  health: {
    dependencyTimeoutMs: toPositiveInt(
      process.env.HEALTH_DEPENDENCY_TIMEOUT_MS,
      1500,
    ),
  },
  observability: {
    enableMetrics: toBoolean(process.env.ENABLE_METRICS, true),
  },
  rateLimit: {
    publicApi: {
      windowMs: toPositiveInt(
        process.env.RATE_LIMIT_PUBLIC_WINDOW_MS,
        15 * 60 * 1000,
      ),
      max: toPositiveInt(process.env.RATE_LIMIT_PUBLIC_MAX, 200),
    },
    auth: {
      windowMs: toPositiveInt(
        process.env.RATE_LIMIT_AUTH_WINDOW_MS,
        60 * 60 * 1000,
      ),
      max: toPositiveInt(process.env.RATE_LIMIT_AUTH_MAX, 10),
    },
    internal: {
      windowMs: toPositiveInt(
        process.env.RATE_LIMIT_INTERNAL_WINDOW_MS,
        60 * 1000,
      ),
      max: toPositiveInt(process.env.RATE_LIMIT_INTERNAL_MAX, 2000),
    },
    user: {
      windowMs: toPositiveInt(process.env.RATE_LIMIT_USER_WINDOW_MS, 60 * 1000),
      max: toPositiveInt(process.env.RATE_LIMIT_USER_MAX, 120),
    },
  },
});

export default config;
