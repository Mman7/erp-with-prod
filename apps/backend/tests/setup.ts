import { afterAll, beforeEach } from "vitest";

process.env.NODE_ENV ??= "test";
process.env.DATABASE_URL ??=
  "postgresql://postgres:postgres@localhost:5432/sudu_ai_test?schema=public";
process.env.JWT_SECRET ??= "test-secret-that-is-at-least-32-characters";
process.env.JWT_ISSUER ??= "sudu-ai";
process.env.JWT_AUDIENCE ??= "sudu-ai-api";
process.env.FRONTEND_URL ??= "http://localhost:5173";

beforeEach(async () => {
  const database = await import("../src/config/database.js");
  await database.prisma.productionOrder.deleteMany();
  await database.prisma.user.deleteMany();
  await database.prisma.orderNumberSequence.upsert({
    where: { key: "production_order" },
    create: { key: "production_order", nextNumber: 1 },
    update: { nextNumber: 1 },
  });
});

afterAll(async () => {
  const database = await import("../src/config/database.js");
  await database.disconnectDatabase();
});
