import { createClient } from "redis";
import logger from "../utils/logger.js";
import config from "../config/env.config.js";
import {
  setDependencyRequired,
  setDependencyState,
} from "../health/dependency.state.js";

const redisClient = createClient({
  url: config.database.redisUri || "redis://localhost:6379",
  socket: {
    connectTimeout: config.database.redisConnectTimeoutMs,
  },
});

redisClient.on("error", (err) =>
  logger.error(`Redis Client Error: ${err.message}`),
);
redisClient.on("connect", () => {
  logger.info("Redis Connected Successfully");
  setDependencyState("redis", "up", "Redis client connected");
});

redisClient.on("end", () => {
  setDependencyState("redis", "down", "Redis connection closed");
});

setDependencyRequired("redis", config.database.redisRequired);

export const connectRedis = async () => {
  if (redisClient.isOpen) return redisClient;

  try {
    await redisClient.connect();
    setDependencyState("redis", "up", "Redis ready");
  } catch (error) {
    setDependencyState("redis", "down", error.message);
    logger.error(
      `Redis connection failed, continuing without Redis-backed features: ${error.message}`,
    );

    if (config.database.redisRequired) {
      throw error;
    }
  }

  return redisClient;
};

export const disconnectRedis = async () => {
  if (!redisClient.isOpen) return;

  try {
    await redisClient.quit();
    setDependencyState("redis", "down", "Redis disconnected gracefully");
  } catch (error) {
    logger.error(`Redis disconnect failed: ${error.message}`);
    setDependencyState("redis", "down", "Redis disconnect failed");
  }
};

export const isRedisReady = () => redisClient.isOpen;

export default redisClient;
