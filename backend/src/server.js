// --- packages import --- //
import http from "http";
import mongoose from "mongoose";

// ---  local imports --- //
import app from "./app.js";
import connectMongo from "./core/database/mongo.connection.js";
import config from "./core/config/env.config.js";
import logger from "./core/utils/logger.js";

// Catch synchronous errors before they crash the app unexpectedly
process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION! Shutting down...");
  logger.error(err.name, err.message, err.stack);
  process.exit(1);
});

const server = http.createServer(app);
const PORT = config?.port;

// --- Funtion to start server --- //
const startServer = async () => {
  await connectMongo();

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in ${config.env} mode`);
  });
};

startServer();

// Catch asynchronous unhandled promise rejections
process.on("unhandledRejection", (err) => {
  logger.error("UNHANDLED REJECTION! Shutting down gracefully...");
  logger.error(err.name, err.message);
  server.close(async () => {
    await mongoose.connection.close();
    logger.info("Server and MongoDB connection closed");
    process.exit(1);
  });
});

// --- Funtion to shutdown server --- //
const shutdown = async () => {
  logger.info("Shutting down server...");
  server.close(async () => {
    await mongoose.connection.close();
    logger.info("Server and MongoDB connection closed");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);