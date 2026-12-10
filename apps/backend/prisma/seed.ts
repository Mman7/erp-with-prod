import bcrypt from "bcryptjs";
import { disconnectDatabase, prisma } from "../src/config/database.js";

const seedPassword = "password123";

const productNames = [
  "Aluminum Housing",
  "Steel Bracket",
  "Control Panel",
  "Drive Shaft",
  "Sensor Mount",
  "Conveyor Frame",
  "Hydraulic Pump",
  "Industrial Valve",
  "Motor Assembly",
  "Pressure Sensor",
  "Gear Housing",
  "Bearing Set",
];

const statuses = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(seedPassword, 12);

  await prisma.$transaction(async (transaction) => {
    await transaction.productionOrder.deleteMany();
    await transaction.user.deleteMany();

    await transaction.user.createMany({
      data: [
        { email: "demo@example.com", password: passwordHash },
        { email: "planner@example.com", password: passwordHash },
      ],
    });

    const users = await transaction.user.findMany({
      where: { email: { in: ["demo@example.com", "planner@example.com"] } },
      orderBy: { email: "asc" },
    });

    await transaction.orderNumberSequence.upsert({
      where: { key: "production_order" },
      create: { key: "production_order", nextNumber: 51 },
      update: { nextNumber: 51 },
    });

    await transaction.productionOrder.createMany({
      data: Array.from({ length: 50 }, (_, index) => {
        const number = index + 1;
        const month = (index % 4) + 1;
        const day = (index % 28) + 1;

        return {
          orderNumber: `PO-${String(number).padStart(6, "0")}`,
          productName: `${productNames[index % productNames.length]} ${number}`,
          quantity: ((index * 37) % 500) + 1,
          status: statuses[index % statuses.length],
          dueDate: new Date(
            `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T00:00:00.000Z`,
          ),
          createdById: users[index % users.length].id,
          createdAt: new Date(
            `2026-${String((index % 12) + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}T09:${String(index % 60).padStart(2, "0")}:00.000Z`,
          ),
        };
      }),
    });
  });

  console.log("Seeded 2 users and 50 production orders.");
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
