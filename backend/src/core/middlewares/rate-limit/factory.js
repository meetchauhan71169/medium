// --- packages imports --- //
import { RedisStore } from "rate-limit-redis";
import rateLimit from "express-rate-limit";

// -- local import --- //
import redisClient from "../../database/redis.connection.js"; // <-- Add this
import AppError from "../../utils/AppError.js";
import { buildIdentifier } from "./key.util.js";
import {
    resolveRateLimitPolicy,
    shouldBypassInternal,
    shouldSkipPath,
} from "./policy.util.js";

export const createRateLimiter = (policyName, overrides = {}) => {
  const policy = resolveRateLimitPolicy(policyName, overrides);

  return rateLimit({
    windowMs: policy?.windowMs,
    limit: policy?.max,
    store: new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
    }),
    standardHeaders: policy?.standardHeaders,
    legacyHeaders: policy?.legacyHeaders,
    keyGenerator: (req) => buildIdentifier(req, policy.keyStrategy),
    skip: (req) =>
      shouldBypassInternal(req, policy) || shouldSkipPath(req, policy),
    handler: (req, res, next) => {
      next(
        new AppError(policy.message, 429, policy.errorCode, {
          identifier: buildIdentifier(req, policy.keyStrategy),
          retryAfterSeconds: req.rateLimit?.resetTime
            ? Math.max(
                0,
                Math.ceil(
                  (req.rateLimit.resetTime.getTime() - Date.now()) / 1000,
                ),
              )
            : null,
        }),
      );
    },
  });
};
