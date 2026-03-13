// -- local import --- //
import config from "../../config/env.config.js";
import rateLimitConfig from "../../config/rateLimit.config.js";

export const resolveRateLimitPolicy = (policyName, overrides = {}) => {
  const basePolicy = rateLimitConfig?.policies[policyName];

  if (!basePolicy) {
    throw new Error(`Unknown rate limit policy: ${policyName}`);
  }

  return {
    ...basePolicy,
    ...overrides,
    standardHeaders: rateLimitConfig?.standardHeaders,
    legacyHeaders: rateLimitConfig?.legacyHeaders,
  };
};

export const shouldBypassInternal = (req, policy) => {
  if (!policy.bypassWithInternalKey) return false;
  if (!config.internalApiKey) return false;

  const key = req.headers["x-internal-api-key"];
  return typeof key === "string" && key === config?.internalApiKey;
};

export const shouldSkipPath = (req, policy) => {
  if (!Array.isArray(policy?.skipPaths)) return false;
  return policy?.skipPaths.includes(req.path);
};
