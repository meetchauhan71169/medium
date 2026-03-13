import { createClient } from "redis";
import logger from "../utils/logger.js";
import config from "../config/env.config.js";

const redisClient = createClient({
  url: config.database.redisUri || "redis://localhost:6379",
});

redisClient.on("error", (err) =>
  logger.error(`Redis Client Error: ${err.message}`),
);
redisClient.on("connect", () => logger.info("Redis Connected Successfully"));

// Top-Level Await: Halts the module tree until Redis is fully connected.
// This guarantees the rate limiters will never try to talk to a closed connection.
try {
  await redisClient.connect();
} catch (error) {
  logger.error(
    `Redis connection failed. Is Redis running locally? Error: ${error.message}`,
  );
  process.exit(1);
}

export default redisClient;
