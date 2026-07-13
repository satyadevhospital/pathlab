import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { processAndStoreReportImage, deleteStoredImage } from '../services/image.service.js';

const reportInclude = {
  category: true,
  images: { orderBy: { orderIndex: 'asc' } },
  uploadedByAdmin: { select: { id: true, name: true } },
};

// --- Admin -----------------------------------------------------------------

// POST /api/admin/patients/:patientId/reports  (multipart/form-data, field "images")
export const createReport = asyncHandler(async (req, res) => {
  const patientId = req.params.patientId;
  const patient = await prisma.user.findUnique({ where: { id: patientId } });
  if (!patient) throw ApiError.notFound('Patient not found');

  const { categoryId, title, doctorName, reportDate } = req.body;
  const files = req.files || [];
  if (files.length === 0) throw ApiError.badRequest('At least one image is required');

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw ApiError.badRequest('Invalid category');

  const report = await prisma.report.create({
    data: {
      userId: patientId,
      categoryId,
      title,
      doctorName,
      reportDate: reportDate ? new Date(reportDate) : undefined,
      uploadedByAdminId: req.admin.id,
    },
  });

  try {
    const uploaded = await Promise.all(
      files.map((file) => processAndStoreReportImage(file, { userId: patientId, reportId: report.id }))
    );

    await prisma.reportImage.createMany({
      data: uploaded.map((img, index) => ({
        reportId: report.id,
        imageUrl: img.imageUrl,
        publicId: img.publicId,
        orderIndex: index,
      })),
    });
  } catch (err) {
    // Roll back the report row if image processing/upload failed partway through.
    await prisma.report.delete({ where: { id: report.id } }).catch(() => {});
    throw err;
  }

  const fullReport = await prisma.report.findUnique({ where: { id: report.id }, include: reportInclude });
  res.status(201).json({ report: fullReport });
});

// GET /api/admin/patients/:patientId/reports
export const listReportsForPatient = asyncHandler(async (req, res) => {
  const reports = await prisma.report.findMany({
    where: { userId: req.params.patientId },
    include: reportInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reports });
});

// PATCH /api/admin/reports/:id
export const updateReport = asyncHandler(async (req, res) => {
  const { title, doctorName, reportDate, categoryId } = req.body;
  const report = await prisma.report
    .update({
      where: { id: req.params.id },
      data: { title, doctorName, categoryId, reportDate: reportDate ? new Date(reportDate) : undefined },
      include: reportInclude,
    })
    .catch(() => null);

  if (!report) throw ApiError.notFound('Report not found');
  res.json({ report });
});

// DELETE /api/admin/reports/:id
export const deleteReport = asyncHandler(async (req, res) => {
  const report = await prisma.report.findUnique({ where: { id: req.params.id }, include: { images: true } });
  if (!report) throw ApiError.notFound('Report not found');

  await Promise.all(report.images.map((img) => deleteStoredImage(img.publicId)));
  await prisma.report.delete({ where: { id: report.id } });

  res.status(204).send();
});

// --- Patient -----------------------------------------------------------------

// GET /api/patient/reports - grouped by category, newest first within each group.
export const listOwnReportsGrouped = asyncHandler(async (req, res) => {
  const reports = await prisma.report.findMany({
    where: { userId: req.patient.id },
    include: reportInclude,
    orderBy: { createdAt: 'desc' },
  });

  const grouped = {};
  for (const report of reports) {
    const key = report.category.slug;
    if (!grouped[key]) grouped[key] = { category: report.category, reports: [] };
    grouped[key].reports.push(report);
  }

  res.json({ groups: Object.values(grouped) });
});

// GET /api/patient/reports/:id - patients may only fetch their own report.
export const getOwnReport = asyncHandler(async (req, res) => {
  const report = await prisma.report.findUnique({ where: { id: req.params.id }, include: reportInclude });
  if (!report || report.userId !== req.patient.id) throw ApiError.notFound('Report not found');
  res.json({ report });
});
