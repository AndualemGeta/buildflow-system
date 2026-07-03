import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { HttpError } from '../utils/errors.js';

export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new HttpError('Authentication required', 401));
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    next(new HttpError('Invalid or expired token', 401));
  }
}

export function authorize(allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new HttpError('Forbidden', 403));
    }
    next();
  };
}
