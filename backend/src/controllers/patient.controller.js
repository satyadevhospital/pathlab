import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

const patientSummarySelect = {
  id: true,
  mobileNumber: true,
  name: true,
  age: true,
  gender: true,
  address: true,
  notes: true,
  createdAt: true,
  _count: { select: { reports: true } },
};

// GET /api/admin/patients?search=
export const listPatients = asyncHandler(async (req, res) => {
  const { search } = req.query;

  const where = search
    ? {
        OR: [
          { mobileNumber: { contains: search } },
          { name: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  const patients = await prisma.user.findMany({
    where,
    select: patientSummarySelect,
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json({ patients });
});

// GET /api/admin/patients/:id
export const getPatient = asyncHandler(async (req, res) => {
  const patient = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: patientSummarySelect,
  });
  if (!patient) throw ApiError.notFound('Patient not found');
  res.json({ patient });
});

// POST /api/admin/patients
export const createPatient = asyncHandler(async (req, res) => {
  const existing = await prisma.user.findUnique({ where: { mobileNumber: req.body.mobileNumber } });
  if (existing) throw ApiError.conflict('A patient with this mobile number already exists');

  const patient = await prisma.user.create({
    data: { ...req.body, createdByAdminId: req.admin.id },
    select: patientSummarySelect,
  });

  res.status(201).json({ patient });
});

// PATCH /api/admin/patients/:id
export const updatePatient = asyncHandler(async (req, res) => {
  const patient = await prisma.user
    .update({ where: { id: req.params.id }, data: req.body, select: patientSummarySelect })
    .catch(() => null);

  if (!patient) throw ApiError.notFound('Patient not found');
  res.json({ patient });
});
