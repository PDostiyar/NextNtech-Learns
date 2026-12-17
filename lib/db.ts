import { PrismaClient } from "@prisma/client";
import { runtimeDatabaseUrl } from "./database-url";

// Reuse one client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// DATABASE_URL, or the Vercel/Supabase integration's pooled URL (see lib/database-url.ts).
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl: runtimeDatabaseUrl() });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
