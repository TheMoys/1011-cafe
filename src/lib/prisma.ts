import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim() ?? '';
  if (!url) return false;
  if (url.includes('ep-ejemplo-pooler') || url.includes('usuario:password@')) {
    return false;
  }
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}
