import { Queue } from "bullmq";
import IORedis from "ioredis";
import config from "../config/env.config.js";
import logger from "../utils/logger.js";
import {
  setDependencyRequired,
  setDependencyState,
} from "../health/dependency.state.js";

const queueConnection = new IORedis(config.database.redisUri, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  connectTimeout: config.database.redisConnectTimeoutMs,
});

setDependencyRequired("queue", false);

queueConnection.on("connect", () => {
  setDependencyState("queue", "up", "Queue Redis connected");
  logger.info("Queue connection established");
});

queueConnection.on("error", (error) => {
  const message = error?.message || "unknown queue error";
  setDependencyState("queue", "down", message);
  logger.error(`Queue connection error: ${message}`);
});

queueConnection.on("close", () => {
  setDependencyState("queue", "down", "Queue Redis connection closed");
});

export const connectQueue = async () => {
  try {
    await queueConnection.connect();
    setDependencyState("queue", "up", "Queue ready");
  } catch (error) {
    setDependencyState("queue", "down", error.message);
    logger.error(`Queue unavailable, continuing without async workers: ${error.message}`);
  }
};

export const disconnectQueue = async () => {
  try {
    if (queueConnection.status !== "end") {
      await queueConnection.quit();
    }
    setDependencyState("queue", "down", "Queue disconnected");
  } catch (error) {
    logger.error(`Queue disconnect failed: ${error.message}`);
  }
};

export const createQueue = (queueName) => {
  return new Queue(queueName, {
    connection: queueConnection,
    prefix: config.queue.prefix,
    defaultJobOptions: {
      attempts: config.queue.defaultJobAttempts,
      backoff: {
        type: "exponential",
        delay: config.queue.backoffMs,
      },
      removeOnComplete: {
        age: 3600,
        count: 1000,
      },
      removeOnFail: {
        age: 24 * 3600,
      },
    },
  });
};

export { queueConnection };
