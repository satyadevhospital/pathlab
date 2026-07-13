import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { signAdminToken } from '../utils/jwt.js';

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const admin = await prisma.admin.findUnique({ where: { username } });
  if (!admin) throw ApiError.unauthorized('Invalid username or password');

  const isValid = await bcrypt.compare(password, admin.passwordHash);
  if (!isValid) throw ApiError.unauthorized('Invalid username or password');

  const token = signAdminToken(admin);
  res.json({
    token,
    admin: { id: admin.id, username: admin.username, name: admin.name, role: admin.role },
  });
});

export const me = asyncHandler(async (req, res) => {
  const { id, username, name, role } = req.admin;
  res.json({ admin: { id, username, name, role } });
});
