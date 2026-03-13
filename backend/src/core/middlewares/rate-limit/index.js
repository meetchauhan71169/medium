import { createRateLimiter } from "./factory.js";

export const publicApiLimiter = createRateLimiter("publicApi");
export const authLimiter = createRateLimiter("auth");
export const internalLimiter = createRateLimiter("internal");
export const userLimiter = createRateLimiter("user");

export { createRateLimiter };
export { buildIdentifier } from "./key.util.js";
export {
  resolveRateLimitPolicy,
  shouldBypassInternal,
  shouldSkipPath,
} from "./policy.util.js";
