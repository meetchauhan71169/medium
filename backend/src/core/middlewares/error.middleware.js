// --- local imports --- //
import logger from "../utils/logger.js";

// --- DEVELOPMENT ERROR RESPONSE --- //
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    errorCode: err.errorCode,
    errors: err.errors,
    stack: err.stack,
    error: err,
  });
};

// --- PRODUCTION ERROR RESPONSE --- //
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      errorCode: err.errorCode,
      errors: err.errors,
    });
  }
  // Programming or other unknown error: don't leak sensitive details 
  else {
    // 1) Log the error for our server logs (we will add a real logger later)
    logger.error("Production ERROR Stack ", err);

    // 2) Send a generic, safe message to the frontend React app
    res.status(500).json({
      status: "error",
      message: "Something went wrong on our end. Please try again later.",
    });
  }
};

// --- THE MAIN MIDDLEWARE --- //
export const globalErrorHandler = (err, req, res, next) => {
  // Set defaults if they aren't provided
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === "production") {
    // Create a shallow copy of the error to mutate safely
    let error = { ...err };
    error.message = err.message;
    error.name = err.name;

    sendErrorProd(error, res);
  }
};
