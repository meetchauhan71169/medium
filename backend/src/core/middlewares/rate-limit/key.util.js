import { ipKeyGenerator } from "express-rate-limit";

const normalizeIp = (value) => {
  if (!value || typeof value !== "string") return "unknown";
  return value.startsWith("::ffff:") ? value.slice(7) : value;
};

const getForwardedIp = (req) => {
  const xForwardedFor = req.headers["x-forwarded-for"];
  if (typeof xForwardedFor !== "string") return null;
  const first = xForwardedFor.split(",")[0]?.trim();
  return first || null;
};

const getClientIp = (req) => {
  // req.ip respects app.set("trust proxy", ...).
  return normalizeIp(req.ip || getForwardedIp(req) || req.socket?.remoteAddress || "unknown");
};

const getUserId = (req) => {
  const userId = req.user?.id || req.user?._id;
  return userId ? String(userId) : null;
};

export const buildIdentifier = (req, keyStrategy) => {
  const ip = getClientIp(req);
  const ipKey = ipKeyGenerator(ip);

  if (keyStrategy === "user") {
    return `user:${getUserId(req) || ipKey}`;
  }

  if (keyStrategy === "user-or-ip") {
    const userId = getUserId(req);
    return userId ? `user:${userId}` : `ip:${ipKey}`;
  }

  return `ip:${ipKey}`;
};
