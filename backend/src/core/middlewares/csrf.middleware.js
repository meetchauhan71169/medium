import crypto from "crypto";
import AppError from "../utils/AppError.js";

const CSRF_COOKIE_NAME = "csrf_token";

export const issueCsrfToken = (_req, res, next) => {
  const token = crypto.randomBytes(24).toString("hex");

  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000,
  });

  res.locals.csrfToken = token;
  next();
};

export const requireCsrf = (req, _res, next) => {
  const method = req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return next();
  }

  const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME];
  const csrfHeader = req.headers["x-csrf-token"];

  if (!csrfCookie || typeof csrfHeader !== "string") {
    return next(new AppError("Missing CSRF token", 403, "CSRF_MISSING"));
  }

  if (csrfCookie !== csrfHeader) {
    return next(new AppError("Invalid CSRF token", 403, "CSRF_INVALID"));
  }

  next();
};
