import dotenv from "dotenv";
dotenv.config();

import { defineConfig } from "prisma/config";

// O nosso espião para testar o .env
console.log("🛠️ Lendo o .env:", process.env.DATABASE_URL ? "URL encontrada com sucesso!" : "URL VAZIA (O arquivo .env não foi lido)");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});