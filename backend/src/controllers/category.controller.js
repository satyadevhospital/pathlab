import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function slugify(name) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// GET /api/categories - used by both admin (upload picker) and patient (tabs) apps.
export const listCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });
  res.json({ categories });
});

// POST /api/admin/categories - lets hospital staff add new categories without a deploy.
export const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const category = await prisma.category.create({
    data: { name, slug: slugify(name) },
  });
  res.status(201).json({ category });
});
