import AppError from "../utils/AppError.js";

export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (error) {
    const issues = error?.issues || error?.errors || [];

    const errors = issues.map((err) => ({
      field: Array.isArray(err.path) ? err.path.join(".") : "unknown",
      message: err.message,
    }));

    next(new AppError("Validation Error", 400, "VALIDATION_FAILED", errors));
  }
};
