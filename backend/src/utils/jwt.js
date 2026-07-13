import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signAdminToken(admin) {
  return jwt.sign(
    { sub: admin.id, role: 'admin', adminRole: admin.role, username: admin.username },
    env.jwtSecret,
    { expiresIn: env.jwtAdminExpiresIn }
  );
}

export function signPatientToken(user) {
  return jwt.sign(
    { sub: user.id, role: 'patient', mobileNumber: user.mobileNumber },
    env.jwtSecret,
    { expiresIn: env.jwtPatientExpiresIn }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
