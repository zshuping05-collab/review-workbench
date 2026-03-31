const { PrismaClient } = require("@prisma/client");

const globalForPrisma = globalThis;

const prisma = globalForPrisma.__reviewWorkbenchPrisma__ ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__reviewWorkbenchPrisma__ = prisma;
}

module.exports = {
  prisma,
};
