import { PrismaClient } from "@prisma/client";

try {
  process.loadEnvFile(process.env.NODE_ENV === "test" ? ".env.test" : ".env");
} catch {
  // Variáveis de ambiente podem vir diretamente do sistema/container
}

const prisma = new PrismaClient();

export default prisma;
