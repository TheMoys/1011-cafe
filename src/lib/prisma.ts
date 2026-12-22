import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaUrl: string | undefined;
};

export function normalizeDatabaseUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  try {
    const u = new URL(trimmed);
    if (u.hostname.endsWith('.neon.tech')) {
      u.searchParams.delete('channel_binding');
      if (u.hostname.includes('-pooler') && !u.searchParams.has('pgbouncer')) {
        u.searchParams.set('pgbouncer', 'true');
      }
      if (!u.searchParams.has('connect_timeout')) {
        u.searchParams.set('connect_timeout', '20');
      }
      if (!u.searchParams.has('pool_timeout')) {
        u.searchParams.set('pool_timeout', '20');
      }
    }
    return u.toString();
  } catch {
    return trimmed;
  }
}

const normalizedUrl = normalizeDatabaseUrl(process.env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma && globalForPrisma.prismaUrl === normalizedUrl
    ? globalForPrisma.prisma
    : new PrismaClient({
        ...(normalizedUrl ? { datasources: { db: { url: normalizedUrl } } } : {}),
        log: ['warn'],
      });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaUrl = normalizedUrl;
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim() ?? '';
  if (!url) return false;
  if (url.includes('ep-ejemplo-pooler') || url.includes('usuario:password@')) {
    return false;
  }
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}

function isTransientConnectionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; code?: string; message?: string };
  if (err.name === 'PrismaClientInitializationError') return true;
  if (err.code && ['P1001', 'P1002', 'P1017'].includes(err.code)) return true;
  if (
    err.message &&
    /Can't reach database server|Closed|timeout|connection/i.test(err.message)
  ) {
    return true;
  }
  return false;
}

export async function withPrismaRetry<T>(
  fn: () => Promise<T>,
  retries = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < retries && isTransientConnectionError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}
