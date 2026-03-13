// --- packages import --- //
import mongoose from "mongoose";

// --- local imports --- //
import config from "../config/env.config.js";
import logger from "../utils/logger.js";

// --- Fucntion for Database Connection --- //
const connectMongo = async () => {
  try {
    const conn = await mongoose.connect(config.database.uri);
    logger.info(
      `MongoDB Connected: ${conn.connection.host}`,
    );
  } catch (error) {
    logger.error(`DB connection failed: ${error.message}`);
    process.exit(1);
  }
};

export default connectMongo;
