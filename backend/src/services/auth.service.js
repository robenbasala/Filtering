import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

export async function registerUser(data) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError('Email already registered', 409);

  const passwordHash = await bcrypt.hash(data.password, 12);

  let organizationId = null;
  let role = 'ORG_ADMIN';

  if (data.organizationName) {
    const org = await prisma.organization.create({
      data: { name: data.organizationName },
    });
    organizationId = org.id;
  }

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
      phone: data.phone || null,
      role,
      organizationId,
    },
    include: { organization: true },
  });

  const token = generateToken(user);
  return { user: sanitizeUser(user), token };
}

export async function loginUser(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { organization: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError('Invalid email or password', 401);

  const token = generateToken(user);
  return { user: sanitizeUser(user), token };
}

export async function getUserById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { organization: true },
  });
  if (!user) throw new AppError('User not found', 404);
  return sanitizeUser(user);
}

function generateToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
      organizationId: user.organizationId,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function sanitizeUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}
