import { randomBytes } from "node:crypto";
import { Prisma } from "../../generated/prisma/client.js";
import {
  conflictError,
  notFoundError,
  validationError,
} from "../../shared/errors/app-error.js";
import { orderRepository } from "./order.repository.js";
import type {
  CreateOrderInput,
  OrderListInput,
  OrderStatus,
  ProductionOrder,
} from "./order.types.js";

function mapOrder(order: {
  id: string;
  orderNumber: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}): ProductionOrder {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    productName: order.productName,
    quantity: order.quantity,
    status: order.status,
    dueDate: order.dueDate.toISOString().slice(0, 10),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export function isAllowedTransition(
  current: OrderStatus,
  next: OrderStatus,
): boolean {
  return (
    (current === "PENDING" && next === "IN_PROGRESS") ||
    (current === "IN_PROGRESS" && next === "COMPLETED")
  );
}

function generateOrderNumber(): string {
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `PO-${Date.now().toString().slice(-8)}-${suffix}`;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export const orderService = {
  async list(input: OrderListInput): Promise<{
    items: ProductionOrder[];
    pagination: { page: number; pageSize: number; total: number };
    summary: {
      total: number;
      pending: number;
      inProgress: number;
      completed: number;
    };
  }> {
    const result = await orderRepository.findMany(input);
    return {
      items: result.items.map(mapOrder),
      pagination: {
        page: input.page,
        pageSize: input.pageSize,
        total: result.total,
      },
      summary: result.summary,
    };
  },

  async create(input: CreateOrderInput): Promise<ProductionOrder> {
    const dueDate = new Date(`${input.dueDate}T00:00:00.000Z`);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const order = await orderRepository.create(generateOrderNumber(), {
          productName: input.productName,
          quantity: input.quantity,
          dueDate,
        });
        return mapOrder(order);
      } catch (error) {
        if (!isUniqueViolation(error)) {
          throw error;
        }
      }
    }

    throw conflictError("Unable to generate a unique order number");
  },

  async updateStatus(
    id: string,
    status: OrderStatus,
  ): Promise<ProductionOrder> {
    const existing = await orderRepository.findById(id);
    if (!existing) {
      throw notFoundError("Production order not found");
    }

    if (!isAllowedTransition(existing.status, status)) {
      throw validationError(
        `Invalid status transition from ${existing.status} to ${status}`,
      );
    }

    const updated = await orderRepository.updateStatus(id, status);
    return mapOrder(updated);
  },
};
