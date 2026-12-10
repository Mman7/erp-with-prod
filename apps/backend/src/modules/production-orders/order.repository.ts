import { prisma } from "../../config/database.js";
import type { CreateOrderInput, EditOrderInput } from "./order.validation.js";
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
        include: { createdBy: { select: { id: true, email: true } } },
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
    return prisma.productionOrder.findUnique({
      where: { id },
      include: { createdBy: { select: { id: true, email: true } } },
    });
  },

  async create(input: CreateOrderInput, createdById: string) {
    return prisma.$transaction(async (transaction) => {
      const sequence = await transaction.orderNumberSequence.update({
        where: { key: "production_order" },
        data: { nextNumber: { increment: 1 } },
        select: { nextNumber: true },
      });
      const allocatedNumber = sequence.nextNumber - 1;
      const orderNumber = `PO-${String(allocatedNumber).padStart(6, "0")}`;

      return transaction.productionOrder.create({
        data: {
          orderNumber,
          productName: input.productName,
          quantity: input.quantity,
          dueDate: new Date(`${input.dueDate}T00:00:00.000Z`),
          status: "PENDING",
          createdById,
        },
        include: { createdBy: { select: { id: true, email: true } } },
      });
    });
  },

  edit(id: string, input: EditOrderInput) {
    return prisma.productionOrder.updateMany({
      where: {
        id,
        status: { in: ["PENDING", "IN_PROGRESS"] },
      },
      data: {
        productName: input.productName,
        quantity: input.quantity,
        dueDate: new Date(`${input.dueDate}T00:00:00.000Z`),
      },
    });
  },

  deletePending(id: string) {
    return prisma.productionOrder.deleteMany({
      where: { id, status: "PENDING" },
    });
  },

  updateStatus(id: string, expectedStatus: OrderStatus, status: OrderStatus) {
    return prisma.productionOrder.updateMany({
      where: { id, status: expectedStatus },
      data: { status },
    });
  },
};
