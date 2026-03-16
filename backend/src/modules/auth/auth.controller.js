import AppError from "../../core/utils/AppError.js";
import ApiResponse from "../../core/utils/ApiResponse.js";
import catchAsync from "../../core/utils/catchAsync.js";
import config from "../../core/config/env.config.js";
import User from "../users/user.model.js";
import {
  hashRefreshToken,
  validateRefreshSession,
} from "./auth.middleware.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
} from "../../core/utils/jwt.utils.js";

const createAuthTokens = (userId, roles) => {
  const payload = { sub: String(userId), roles };

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

const getCookieOptions = (days) => ({
  httpOnly: true,
  secure: config.env === "production",
  sameSite: "strict",
  maxAge: days * 24 * 60 * 60 * 1000,
  path: "/",
});

const getAccessCookieOptions = () => ({
  ...getCookieOptions(config.auth.jwtCookieExpiresInDays),
  maxAge: 15 * 60 * 1000,
});

const setSessionCookies = (res, accessToken, refreshToken) => {
  res.cookie("access_token", accessToken, getAccessCookieOptions());
  res.cookie(
    "refresh_token",
    refreshToken,
    getCookieOptions(config.auth.jwtCookieExpiresInDays),
  );
};

const clearSessionCookies = (res) => {
  res.clearCookie("access_token", { path: "/" });
  res.clearCookie("refresh_token", { path: "/" });
};

export const signup = catchAsync(async (req, res, next) => {
  const { name, username, email, password, bio } = req.body;

  const existing = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
  });

  if (existing) {
    return next(
      new AppError(
        "Email or username already in use",
        409,
        "USER_ALREADY_EXISTS",
      ),
    );
  }

  const user = await User.create({
    name,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password,
    bio: bio || "",
  });

  const { accessToken, refreshToken } = createAuthTokens(user._id, user.roles);
  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save();

  setSessionCookies(res, accessToken, refreshToken);

  res.status(201).json(
    new ApiResponse(
      201,
      {
        user: {
          id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          roles: user.roles,
        },
        csrfToken: res.locals.csrfToken,
      },
      "User registered",
    ),
  );
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password +isActive +refreshTokenHash",
  );

  if (!user || !user.isActive) {
    return next(new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS"));
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    return next(new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS"));
  }

  const { accessToken, refreshToken } = createAuthTokens(user._id, user.roles);
  user.refreshTokenHash = hashRefreshToken(refreshToken);
  await user.save();

  setSessionCookies(res, accessToken, refreshToken);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        user: {
          id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          roles: user.roles,
        },
        csrfToken: res.locals.csrfToken,
      },
      "Login successful",
    ),
  );
});

export const refresh = catchAsync(async (req, res, next) => {
  const refreshToken = req.cookies?.refresh_token;
  if (!refreshToken) {
    return next(new AppError("Refresh token missing", 401, "REFRESH_MISSING"));
  }

  let decoded;
  try {
    decoded = verifyToken(refreshToken, config.auth.jwtRefreshSecret);
  } catch {
    return next(new AppError("Invalid refresh token", 401, "INVALID_REFRESH"));
  }

  const user = await User.findById(decoded.sub).select("+isActive +refreshTokenHash");
  if (!user || !user.isActive) {
    return next(new AppError("User not found", 401, "USER_NOT_FOUND"));
  }

  const valid = await validateRefreshSession(user, refreshToken);
  if (!valid) {
    return next(new AppError("Session revoked", 401, "SESSION_REVOKED"));
  }

  const tokens = createAuthTokens(user._id, user.roles);
  user.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
  await user.save();

  setSessionCookies(res, tokens.accessToken, tokens.refreshToken);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        csrfToken: res.locals.csrfToken,
      },
      "Session refreshed",
    ),
  );
});

export const logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;

  if (refreshToken) {
    try {
      const decoded = verifyToken(refreshToken, config.auth.jwtRefreshSecret);
      await User.findByIdAndUpdate(decoded.sub, { refreshTokenHash: null });
    } catch {
      // no-op
    }
  }

  clearSessionCookies(res);

  res.status(200).json(new ApiResponse(200, null, "Logged out"));
});

export const me = catchAsync(async (req, res) => {
  res.status(200).json(
    new ApiResponse(
      200,
      {
        id: req.user._id,
        name: req.user.name,
        username: req.user.username,
        email: req.user.email,
        roles: req.user.roles,
      },
      "Current user",
    ),
  );
});
