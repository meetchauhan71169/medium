import { createQueue } from "./connection.js";
import { QUEUE_NAMES } from "./queues.js";

let mediaQueue;
let feedQueue;
let notificationQueue;

const getMediaQueue = () => {
  if (!mediaQueue) mediaQueue = createQueue(QUEUE_NAMES.MEDIA_PROCESSING);
  return mediaQueue;
};

const getFeedQueue = () => {
  if (!feedQueue) feedQueue = createQueue(QUEUE_NAMES.FEED_FANOUT);
  return feedQueue;
};

const getNotificationQueue = () => {
  if (!notificationQueue) {
    notificationQueue = createQueue(QUEUE_NAMES.NOTIFICATION_FANOUT);
  }
  return notificationQueue;
};

export const enqueueMediaProcessing = async (payload, idempotencyKey) => {
  return getMediaQueue().add("media.process", payload, {
    jobId: idempotencyKey,
  });
};

export const enqueueFeedFanout = async (payload, idempotencyKey) => {
  return getFeedQueue().add("feed.fanout", payload, {
    jobId: idempotencyKey,
  });
};

export const enqueueNotificationFanout = async (payload, idempotencyKey) => {
  return getNotificationQueue().add("notification.fanout", payload, {
    jobId: idempotencyKey,
  });
};
