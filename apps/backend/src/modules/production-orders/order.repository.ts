import { prisma } from "../../config/database.js";
import type { OrderListInput, OrderStatus } from "./order.types.js";

export const orderRepository = {
  async findMany(input: OrderListInput) {
    const searchClause = input.search
      ? {
          OR: [
            { orderNumber: { contains: input.search } },
            { productName: { contains: input.search } },
          ],
        }
      : {};

    const where = {
      ...searchClause,
      ...(input.status ? { status: input.status } : {}),
    };

    const [items, total, statusCounts] = await Promise.all([
      prisma.productionOrder.findMany({
        where,
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      }),
      prisma.productionOrder.count({ where }),
      prisma.productionOrder.groupBy({
        by: ["status"],
        where,
        _count: { status: true },
      }),
    ]);

    const summary = {
      total,
      pending: 0,
      inProgress: 0,
      completed: 0,
    };
    for (const count of statusCounts) {
      if (count.status === "PENDING") summary.pending = count._count.status;
      if (count.status === "IN_PROGRESS")
        summary.inProgress = count._count.status;
      if (count.status === "COMPLETED") summary.completed = count._count.status;
    }

    return { items, total, summary };
  },

  findById(id: string) {
    return prisma.productionOrder.findUnique({ where: { id } });
  },

  create(
    orderNumber: string,
    input: {
      productName: string;
      quantity: number;
      dueDate: Date;
    },
  ) {
    return prisma.productionOrder.create({
      data: {
        orderNumber,
        productName: input.productName,
        quantity: input.quantity,
        dueDate: input.dueDate,
        status: "PENDING",
      },
    });
  },

  updateStatus(id: string, status: OrderStatus) {
    return prisma.productionOrder.update({
      where: { id },
      data: { status },
    });
  },
};
