// --- packages imports --- //
import { RedisStore } from "rate-limit-redis";
import rateLimit from "express-rate-limit";

// -- local import --- //
import redisClient, { isRedisReady } from "../../database/redis.connection.js";
import AppError from "../../utils/AppError.js";
import logger from "../../utils/logger.js";
import { buildIdentifier } from "./key.util.js";
import {
  resolveRateLimitPolicy,
  shouldBypassInternal,
  shouldSkipPath,
} from "./policy.util.js";

const buildStore = () => {
  if (!isRedisReady()) {
    logger.warn(
      "Rate limiter is running with in-memory store because Redis is not ready",
    );
    return undefined;
  }

  return new RedisStore({
    sendCommand: (...args) => redisClient.sendCommand(args),
  });
};

export const createRateLimiter = (policyName, overrides = {}) => {
  const policy = resolveRateLimitPolicy(policyName, overrides);

  return rateLimit({
    windowMs: policy?.windowMs,
    limit: policy?.max,
    store: buildStore(),
    standardHeaders: policy?.standardHeaders,
    legacyHeaders: policy?.legacyHeaders,
    passOnStoreError: true,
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
