import { Worker } from "bullmq";
import config from "../core/config/env.config.js";
import logger from "../core/utils/logger.js";
import {
  connectQueue,
  disconnectQueue,
  queueConnection,
} from "../core/queue/connection.js";
import { QUEUE_NAMES } from "../core/queue/queues.js";
import { processMediaJob } from "../core/queue/processors/media.processor.js";
import { processFeedFanoutJob } from "../core/queue/processors/feed.processor.js";
import { processNotificationFanoutJob } from "../core/queue/processors/notification.processor.js";
import { enqueueDeadLetter } from "../core/queue/dead-letter.queue.js";

const workers = [];

const registerWorker = (queueName, processor) => {
  const worker = new Worker(queueName, processor, {
    connection: queueConnection,
    prefix: config.queue.prefix,
    concurrency: 10,
  });

  worker.on("completed", (job) => {
    logger.info(`${queueName} completed job=${job.id}`);
  });

  worker.on("failed", async (job, error) => {
    logger.error(`${queueName} failed job=${job?.id}: ${error.message}`);

    const idempotencyKey = `dlq:${queueName}:${job?.id || "unknown"}`;
    await enqueueDeadLetter(
      {
        queueName,
        jobId: job?.id,
        attemptsMade: job?.attemptsMade,
        data: job?.data,
        error: {
          message: error.message,
          stack: error.stack,
        },
      },
      idempotencyKey,
    );
  });

  workers.push(worker);
};

const start = async () => {
  await connectQueue();

  registerWorker(QUEUE_NAMES.MEDIA_PROCESSING, processMediaJob);
  registerWorker(QUEUE_NAMES.FEED_FANOUT, processFeedFanoutJob);
  registerWorker(QUEUE_NAMES.NOTIFICATION_FANOUT, processNotificationFanoutJob);

  logger.info("Worker runtime started");
};

const shutdown = async () => {
  logger.info("Shutting down worker runtime...");
  await Promise.allSettled(workers.map((worker) => worker.close()));
  await disconnectQueue();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

start().catch((error) => {
  logger.error(`Worker bootstrap failed: ${error.message}`);
  process.exit(1);
});
