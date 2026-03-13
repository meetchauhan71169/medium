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
    // Format Zod errors into a clean, readable array for the frontend
    const errors = error.errors.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));

    next(new AppError("Validation Error", 400, "VALIDATION_FAILED", errors));
  }
};
