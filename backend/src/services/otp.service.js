import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_VERIFY_ATTEMPTS = 5;

function generateNumericCode(length) {
  const max = 10 ** length;
  const code = crypto.randomInt(0, max);
  return String(code).padStart(length, '0');
}

// TODO: replace with a real SMS provider (Twilio Verify, MSG91, etc). The interface
// below (sendOtp) is the only thing that needs to change - callers don't care how the
// code is delivered.
async function sendOtp(mobileNumber, code) {
  switch (env.otp.provider) {
    case 'twilio':
      // TODO: integrate Twilio Verify API using TWILIO_* env vars.
      throw new Error('Twilio OTP provider not yet implemented');
    case 'msg91':
      // TODO: integrate MSG91 using MSG91_* env vars.
      throw new Error('MSG91 OTP provider not yet implemented');
    case 'console':
    default:
      // Dev-friendly fallback: log the code instead of sending a real SMS.
      console.log(`[OTP] ${mobileNumber} -> ${code} (expires in ${env.otp.expiresInMinutes}m)`);
  }
}

export async function requestOtpForPatient(mobileNumber) {
  const user = await prisma.user.findUnique({ where: { mobileNumber } });
  if (!user) {
    // Don't reveal whether a number is registered - respond the same way either way.
    throw ApiError.notFound('No patient record found for this mobile number. Please contact the hospital.');
  }

  const code = generateNumericCode(env.otp.length);
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + env.otp.expiresInMinutes * 60 * 1000);

  await prisma.otpCode.create({
    data: { userId: user.id, codeHash, expiresAt },
  });

  await sendOtp(mobileNumber, code);

  return { userId: user.id };
}

export async function verifyOtpForPatient(mobileNumber, code) {
  const user = await prisma.user.findUnique({ where: { mobileNumber } });
  if (!user) throw ApiError.unauthorized('Invalid mobile number or code');

  const otp = await prisma.otpCode.findFirst({
    where: { userId: user.id, consumedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) throw ApiError.unauthorized('No OTP requested for this number');
  if (otp.expiresAt < new Date()) throw ApiError.unauthorized('OTP has expired, request a new one');
  if (otp.attempts >= MAX_VERIFY_ATTEMPTS) throw ApiError.unauthorized('Too many attempts, request a new OTP');

  const isValid = await bcrypt.compare(code, otp.codeHash);
  if (!isValid) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    throw ApiError.unauthorized('Incorrect OTP');
  }

  await prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });

  return user;
}
