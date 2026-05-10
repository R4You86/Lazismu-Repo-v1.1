
// src/lib/prisma.js
import { PrismaClient } from '@prisma/client';

// Mencegah Next.js bikin banyak instance Prisma saat hot-reload
const globalForPrisma = global;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;