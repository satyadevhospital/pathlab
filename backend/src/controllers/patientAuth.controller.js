import { asyncHandler } from '../utils/asyncHandler.js';
import { requestOtpForPatient, verifyOtpForPatient } from '../services/otp.service.js';
import { signPatientToken } from '../utils/jwt.js';

export const requestOtp = asyncHandler(async (req, res) => {
  const { mobileNumber } = req.body;
  await requestOtpForPatient(mobileNumber);
  res.json({ message: 'OTP sent' });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { mobileNumber, code } = req.body;
  const user = await verifyOtpForPatient(mobileNumber, code);
  const token = signPatientToken(user);
  res.json({
    token,
    user: {
      id: user.id,
      mobileNumber: user.mobileNumber,
      name: user.name,
      age: user.age,
      gender: user.gender,
      address: user.address,
    },
  });
});
