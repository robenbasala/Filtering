import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from './errorHandler.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.userId = payload.userId;
    req.userRole = payload.role;
    req.organizationId = payload.organizationId;
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
}

export async function attachUser(req, res, next) {
  if (!req.userId) return next(new AppError('Authentication required', 401));

  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    include: { organization: true },
  });

  if (!user || !user.isActive) {
    return next(new AppError('User not found or inactive', 401));
  }

  req.user = user;
  next();
}

export function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next();
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.userId = payload.userId;
    req.userRole = payload.role;
    req.organizationId = payload.organizationId;
  } catch {
    // ignore invalid token for optional auth
  }
  next();
}
