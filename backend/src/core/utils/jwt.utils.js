import jwt from "jsonwebtoken";
import config from "../config/env.config.js";

export const signAccessToken = (payload) => {
  return jwt.sign(payload, config.auth.jwtSecret, {
    expiresIn: config.auth.jwtExpiresIn,
  });
};

export const signRefreshToken = (payload) => {
  return jwt.sign(payload, config.auth.jwtRefreshSecret, {
    expiresIn: config.auth.jwtRefreshExpiresIn,
  });
};

export const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};
