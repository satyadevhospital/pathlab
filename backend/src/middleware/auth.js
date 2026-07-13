import { verifyToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { prisma } from '../config/prisma.js';

function extractToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

// Requires a valid admin JWT. Attaches req.admin.
export const requireAdmin = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Missing bearer token');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  if (payload.role !== 'admin') throw ApiError.forbidden('Admin access required');

  const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
  if (!admin) throw ApiError.unauthorized('Admin account no longer exists');

  req.admin = admin;
  next();
});

// Requires a valid patient JWT. Attaches req.patient (the User record).
// Downstream routes must still scope queries to req.patient.id - this middleware only
// proves *who* the caller is, not what they're allowed to touch.
export const requirePatient = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Missing bearer token');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  if (payload.role !== 'patient') throw ApiError.forbidden('Patient access required');

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw ApiError.unauthorized('Patient account no longer exists');

  req.patient = user;
  next();
});
