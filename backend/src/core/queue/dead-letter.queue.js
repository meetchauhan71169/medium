import { createQueue } from "./connection.js";

export const DEAD_LETTER_QUEUE = "dead-letter";

const deadLetterQueue = createQueue(DEAD_LETTER_QUEUE);

export const enqueueDeadLetter = async (payload, idempotencyKey) => {
  const jobId = idempotencyKey || `dlq:${Date.now()}:${Math.random()}`;
  return deadLetterQueue.add("job.failed", payload, { jobId });
};
