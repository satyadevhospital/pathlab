import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'Lab Report', slug: 'lab-report', sortOrder: 1 },
  { name: 'Medical Consultation', slug: 'consultation', sortOrder: 2 },
  { name: 'Medicines', slug: 'medicines', sortOrder: 3 },
  { name: 'Other', slug: 'other', sortOrder: 99 },
];

async function main() {
  for (const category of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log(`Seeded ${DEFAULT_CATEGORIES.length} categories.`);

  const username = process.env.SEED_ADMIN_USERNAME || 'admin';
  const existing = await prisma.admin.findUnique({ where: { username } });
  if (!existing) {
    const password = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.admin.create({
      data: {
        username,
        passwordHash,
        name: process.env.SEED_ADMIN_NAME || 'Super Admin',
        role: 'SUPER_ADMIN',
      },
    });
    console.log(`Seeded admin user "${username}". Change the password after first login.`);
  } else {
    console.log(`Admin user "${username}" already exists, skipping.`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
