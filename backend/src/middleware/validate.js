import { AppError } from './errorHandler.js';

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function validateMultiple(schemas) {
  return (req, res, next) => {
    try {
      for (const [source, schema] of Object.entries(schemas)) {
        if (schema) {
          req[source] = schema.parse(req[source]);
        }
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
