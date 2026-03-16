// --- packages import --- //
import http from "http";

// ---  local imports --- //
import app from "./app.js";
import connectMongo from "./core/database/mongo.connection.js";
import { disconnectMongo } from "./core/database/mongo.connection.js";
import config from "./core/config/env.config.js";
import logger from "./core/utils/logger.js";
import { connectRedis, disconnectRedis } from "./core/database/redis.connection.js";

// Catch synchronous errors before they crash the app unexpectedly
process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION! Shutting down...");
  logger.error(`${err.name}: ${err.message}`);
  logger.error(err.stack);
  process.exit(1);
});

const server = http.createServer(app);
const PORT = config?.port;
let isShuttingDown = false;

// --- Funtion to start server --- //
const startServer = async () => {
  await connectMongo();
  await connectRedis();

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in ${config.env} mode`);
  });
};

startServer().catch((error) => {
  logger.error(`Startup failed: ${error.message}`);
  process.exit(1);
});

// Catch asynchronous unhandled promise rejections
process.on("unhandledRejection", (err) => {
  logger.error("UNHANDLED REJECTION! Shutting down gracefully...");
  logger.error(`${err.name}: ${err.message}`);
  shutdown(1);
});

// --- Funtion to shutdown server --- //
const shutdown = async (exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info("Shutting down server...");

  const forceShutdown = setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, config.gracefulShutdownTimeoutMs);

  server.close(async () => {
    await Promise.allSettled([disconnectMongo(), disconnectRedis()]);
    clearTimeout(forceShutdown);
    logger.info("Server shutdown complete");
    process.exit(exitCode);
  });
};

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));