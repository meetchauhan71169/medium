import redisClient, { isRedisReady } from "../database/redis.connection.js";
import logger from "../utils/logger.js";

const serialize = (value) => JSON.stringify(value);
const deserialize = (value) => {
  if (value === null || value === undefined) return null;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

export const cacheGet = async (key) => {
  if (!isRedisReady()) return null;

  try {
    const value = await redisClient.get(key);
    return deserialize(value);
  } catch (error) {
    logger.error(`cacheGet failed for key=${key}: ${error.message}`);
    return null;
  }
};

export const cacheSet = async (key, value, ttlSeconds = 60) => {
  if (!isRedisReady()) return false;

  try {
    await redisClient.set(key, serialize(value), { EX: ttlSeconds });
    return true;
  } catch (error) {
    logger.error(`cacheSet failed for key=${key}: ${error.message}`);
    return false;
  }
};

export const cacheDel = async (key) => {
  if (!isRedisReady()) return 0;

  try {
    return await redisClient.del(key);
  } catch (error) {
    logger.error(`cacheDel failed for key=${key}: ${error.message}`);
    return 0;
  }
};

export const getOrSetCache = async (key, ttlSeconds, resolver) => {
  const cached = await cacheGet(key);
  if (cached !== null) return cached;

  const fresh = await resolver();
  await cacheSet(key, fresh, ttlSeconds);
  return fresh;
};
