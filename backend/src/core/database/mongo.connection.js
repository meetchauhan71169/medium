// --- packages import --- //
import mongoose from "mongoose";

// --- local imports --- //
import config from "../config/env.config.js";
import logger from "../utils/logger.js";
import { setDependencyState } from "../health/dependency.state.js";

// --- Fucntion for Database Connection --- //
const connectMongo = async () => {
  try {
    const conn = await mongoose.connect(config.database.uri, {
      serverSelectionTimeoutMS: config.database.mongoServerSelectionTimeoutMs,
      maxPoolSize: config.database.mongoMaxPoolSize,
      minPoolSize: config.database.mongoMinPoolSize,
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    setDependencyState("mongo", "up", "Mongo connection established");
    return conn;
  } catch (error) {
    logger.error(`DB connection failed: ${error.message}`);
    setDependencyState("mongo", "down", error.message);
    throw error;
  }
};

export const disconnectMongo = async () => {
  if (mongoose.connection.readyState === 0) return;

  try {
    await mongoose.connection.close();
    setDependencyState("mongo", "down", "Mongo connection closed");
  } catch (error) {
    logger.error(`Mongo disconnect failed: ${error.message}`);
  }
};

export const isMongoReady = () => mongoose.connection.readyState === 1;

export default connectMongo;
