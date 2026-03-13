class AppError extends Error {
  constructor(message, statusCode, errorCode = null, errors = null) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;
    // --- Allows the frontend to trigger specific UI logic based on exact error types --- //
    this.errorCode = errorCode;

    // --- Holds multiple validation issues (e.g., from Zod or Joi) --- //
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
