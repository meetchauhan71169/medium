// --- packages import --- //
import config from "./env.config.js";

const rateLimitConfig = Object.freeze({
  standardHeaders: "draft-8",
  legacyHeaders: false,
  policies: Object.freeze({
    publicApi: Object.freeze({
      windowMs: config.rateLimit.publicApi.windowMs,
      max: config.rateLimit.publicApi.max,
      keyStrategy: "ip",
      message: "Too many requests from this IP, please try again in a few minutes",
      errorCode: "RATE_LIMIT_EXCEEDED",
      skipPaths: Object.freeze(["/health"]),
    }),
    auth: Object.freeze({
      windowMs: config.rateLimit.auth.windowMs,
      max: config.rateLimit.auth.max,
      keyStrategy: "ip",
      message: "Too many authentication attempts, please try again later",
      errorCode: "AUTH_RATE_LIMIT_EXCEEDED",
    }),
    internal: Object.freeze({
      windowMs: config.rateLimit.internal.windowMs,
      max: config.rateLimit.internal.max,
      keyStrategy: "ip",
      message: "Internal rate limit exceeded",
      errorCode: "INTERNAL_RATE_LIMIT_EXCEEDED",
      bypassWithInternalKey: true,
    }),
    user: Object.freeze({
      windowMs: config.rateLimit.user.windowMs,
      max: config.rateLimit.user.max,
      keyStrategy: "user-or-ip",
      message: "Too many requests for this account, please try again shortly",
      errorCode: "USER_RATE_LIMIT_EXCEEDED",
    }),
  }),
});

export default rateLimitConfig;
