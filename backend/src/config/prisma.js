import { PrismaClient } from '@prisma/client';

// Single shared Prisma instance across the app (avoids exhausting DB connections in dev
// when nodemon reloads modules).
export const prisma = new PrismaClient();
