import { z } from 'zod';

// Adjust this if the hospital serves patients outside India.
// TODO: confirm expected mobile number format/country coverage.
export const mobileNumberSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Mobile number must be a valid 10-digit Indian mobile number');

export const otpCodeSchema = z.string().trim().regex(/^\d{4,8}$/, 'Invalid OTP code');

export const createPatientSchema = z.object({
  mobileNumber: mobileNumberSchema,
  name: z.string().trim().min(2).max(120),
  age: z.coerce.number().int().min(0).max(150).optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  address: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const updatePatientSchema = createPatientSchema.partial().omit({ mobileNumber: true });

export const createReportSchema = z.object({
  userId: z.string().uuid(),
  categoryId: z.string().uuid(),
  title: z.string().trim().max(200).optional(),
  doctorName: z.string().trim().max(200).optional(),
  reportDate: z.coerce.date().optional(),
});

export const updateReportSchema = createReportSchema
  .omit({ userId: true })
  .partial();

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export const requestOtpSchema = z.object({
  mobileNumber: mobileNumberSchema,
});

export const verifyOtpSchema = z.object({
  mobileNumber: mobileNumberSchema,
  code: otpCodeSchema,
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
});
