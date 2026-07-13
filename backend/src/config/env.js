import 'dotenv/config';

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:4000',

  databaseUrl: required('DATABASE_URL'),

  jwtSecret: required('JWT_SECRET'),
  jwtAdminExpiresIn: process.env.JWT_ADMIN_EXPIRES_IN || '12h',
  jwtPatientExpiresIn: process.env.JWT_PATIENT_EXPIRES_IN || '30d',

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },

  otp: {
    provider: process.env.OTP_PROVIDER || 'console',
    expiresInMinutes: Number(process.env.OTP_EXPIRES_IN_MINUTES || 5),
    length: Number(process.env.OTP_LENGTH || 6),
  },
};

export const isProd = env.nodeEnv === 'production';
