// --- packages import --- //
import dotenv from "dotenv";
import path from "path";

const toPositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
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

const requiredVariables = ["MONGO_URI", "PORT"];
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
  port: parseInt(process.env.PORT, 10) || 5000,
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY, environment),
  internalApiKey: process.env.INTERNAL_API_KEY || "",
  database: {
    uri: process.env.MONGO_URI,
    redisUri: process.env.REDIS_URI || "redis://localhost:6379",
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
