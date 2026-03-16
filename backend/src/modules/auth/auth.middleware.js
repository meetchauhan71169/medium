import crypto from "crypto";
import AppError from "../../core/utils/AppError.js";
import catchAsync from "../../core/utils/catchAsync.js";
import User from "../users/user.model.js";
import { verifyToken } from "../../core/utils/jwt.utils.js";
import config from "../../core/config/env.config.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const protect = catchAsync(async (req, _res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.access_token) {
    token = req.cookies.access_token;
  }

  if (!token) {
    return next(new AppError("Authentication required", 401, "UNAUTHENTICATED"));
  }

  let decoded;
  try {
    decoded = verifyToken(token, config.auth.jwtSecret);
  } catch {
    return next(new AppError("Invalid or expired token", 401, "INVALID_TOKEN"));
  }

  const currentUser = await User.findById(decoded.sub).select("+isActive");
  if (!currentUser || !currentUser.isActive) {
    return next(new AppError("User no longer exists", 401, "USER_NOT_FOUND"));
  }

  req.user = currentUser;
  next();
});

export const optionalAuth = catchAsync(async (req, _res, next) => {
  const token = req.cookies?.access_token;
  if (!token) return next();

  try {
    const decoded = verifyToken(token, config.auth.jwtSecret);
    const currentUser = await User.findById(decoded.sub).select("+isActive");
    if (currentUser && currentUser.isActive) {
      req.user = currentUser;
    }
  } catch {
    req.user = null;
  }

  next();
});

export const requireRoles = (...roles) => (req, _res, next) => {
  const userRoles = req.user?.roles || [];
  const allowed = roles.some((role) => userRoles.includes(role));

  if (!allowed) {
    return next(new AppError("Insufficient permissions", 403, "FORBIDDEN"));
  }

  next();
};

export const validateRefreshSession = async (user, refreshToken) => {
  if (!user?.refreshTokenHash || !refreshToken) return false;
  return user.refreshTokenHash === hashToken(refreshToken);
};

export const hashRefreshToken = hashToken;
