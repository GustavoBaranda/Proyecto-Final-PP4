import { PrismaClient } from '@prisma/client';

// Instancia de PrismaClient con opciones de logging
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    },
  },
});

export default prisma;