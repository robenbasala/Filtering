import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';

export const list = asyncHandler(async (req, res) => {
  const where = req.user.role === 'SUPER_ADMIN'
    ? {}
    : { id: req.user.organizationId };

  const organizations = await prisma.organization.findMany({
    where,
    orderBy: { name: 'asc' },
    include: { _count: { select: { campaigns: true, users: true } } },
  });

  res.json({ organizations });
});

export const getById = asyncHandler(async (req, res) => {
  const org = await prisma.organization.findUnique({
    where: { id: req.params.id },
    include: { users: { select: { id: true, name: true, email: true, role: true } } },
  });

  if (!org) throw new AppError('Organization not found', 404);

  if (req.user.role !== 'SUPER_ADMIN' && org.id !== req.user.organizationId) {
    throw new AppError('Access denied', 403);
  }

  res.json({ organization: org });
});

export const create = asyncHandler(async (req, res) => {
  const { name, logoUrl, website, email, phone, addressStreet, addressCity, addressState, addressZip } = req.body;

  if (!name) throw new AppError('Organization name is required', 400);

  const org = await prisma.organization.create({
    data: {
      name,
      logoUrl: logoUrl || null,
      website: website || null,
      email: email || null,
      phone: phone || null,
      addressStreet: addressStreet || null,
      addressCity: addressCity || null,
      addressState: addressState || null,
      addressZip: addressZip || null,
    },
  });

  res.status(201).json({ organization: org });
});

export const update = asyncHandler(async (req, res) => {
  const existing = await prisma.organization.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Organization not found', 404);

  if (req.user.role !== 'SUPER_ADMIN' && existing.id !== req.user.organizationId) {
    throw new AppError('Access denied', 403);
  }

  const org = await prisma.organization.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json({ organization: org });
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.organization.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Organization not found', 404);

  await prisma.organization.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});
