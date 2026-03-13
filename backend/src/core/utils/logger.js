
// --- packages import --- //
import winston from "winston";
import "winston-daily-rotate-file";

// ---  local imports --- //
import config from "../config/env.config.js";

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

// Custom format for terminal output
const consoleFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} ${level}: ${stack || message}`;
});

const logger = winston.createLogger({
  level: config?.env === "development" ? "debug" : "info",
  format: combine(
    timestamp({ format: "DD-MM-YYYY HH:mm:ss" }),
    errors({ stack: true }), // Capture stack traces
    config.env === "production" ? json() : combine(colorize(), consoleFormat),
  ),
  transports: [new winston.transports.Console()],
});

// In production, save logs to rotating files
if (config?.env === "production") {
  logger.add(
    new winston.transports.DailyRotateFile({
      filename: "logs/error-%DATE%.log",
      datePattern: "DD-MM-YYYY",
      level: "error",
      maxFiles: "14d", // Keep logs for 14 days
    }),
  );
  logger.add(
    new winston.transports.DailyRotateFile({
      filename: "logs/combined-%DATE%.log",
      datePattern: "DD-MM-YYYY",
      maxFiles: "14d",
    }),
  );
}

// Create a stream for Morgan to pipe HTTP logs into Winston
export const stream = {
  write: (message) => logger.info(message.trim()),
};

export default logger;
