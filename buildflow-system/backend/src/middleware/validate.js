import { z } from 'zod';
import { HttpError } from '../utils/errors.js';

export function validate(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ');
      return next(new HttpError(message, 400));
    }
    req.body = parsed.data;
    next();
  };
}
