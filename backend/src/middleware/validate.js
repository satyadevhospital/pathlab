import { ApiError } from '../utils/ApiError.js';

// Validates req.body (or req.query) against a Zod schema and replaces it with the
// parsed/coerced value so controllers can trust the shape of the data.
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(ApiError.badRequest('Validation failed', result.error.flatten()));
  }
  req.body = result.data;
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return next(ApiError.badRequest('Validation failed', result.error.flatten()));
  }
  req.query = result.data;
  next();
};
