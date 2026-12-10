import { Prisma } from "../../generated/prisma/client.js";
import {
  conflictError,
  notFoundError,
  validationError,
} from "../../shared/errors/app-error.js";
import { orderRepository } from "./order.repository.js";
import type { EditOrderInput } from "./order.validation.js";
import type {
  CreateOrderInput,
  OrderListInput,
  OrderStatus,
  ProductionOrder,
} from "./order.types.js";

const productionOrderNotFoundMessage = "Production order not found";

function mapOrder(order: {
  id: string;
  orderNumber: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: { id: string; email: string };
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
    createdBy: order.createdBy,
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

  async create(
    input: CreateOrderInput,
    createdById: string,
  ): Promise<ProductionOrder> {
    try {
      const order = await orderRepository.create(input, createdById);
      return mapOrder(order);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw conflictError("Unable to generate a unique order number");
      }
      throw error;
    }
  },

  async getById(id: string): Promise<ProductionOrder> {
    const order = await orderRepository.findById(id);
    if (!order) throw notFoundError(productionOrderNotFoundMessage);
    return mapOrder(order);
  },

  async edit(id: string, input: EditOrderInput): Promise<ProductionOrder> {
    const existing = await orderRepository.findById(id);
    if (!existing) throw notFoundError(productionOrderNotFoundMessage);
    if (existing.status === "COMPLETED") {
      throw conflictError("Completed production orders cannot be edited");
    }

    const updateResult = await orderRepository.edit(id, input);
    if (updateResult.count !== 1) {
      const latest = await orderRepository.findById(id);
      if (!latest) throw notFoundError(productionOrderNotFoundMessage);
      if (latest.status === "COMPLETED") {
        throw conflictError("Completed production orders cannot be edited");
      }
      throw conflictError("Production order changed concurrently");
    }

    const updated = await orderRepository.findById(id);
    if (!updated) throw notFoundError(productionOrderNotFoundMessage);
    return mapOrder(updated);
  },

  async delete(id: string): Promise<void> {
    const existing = await orderRepository.findById(id);
    if (!existing) throw notFoundError(productionOrderNotFoundMessage);
    if (existing.status !== "PENDING") {
      throw conflictError("Only pending production orders can be deleted");
    }

    const deleteResult = await orderRepository.deletePending(id);
    if (deleteResult.count !== 1) {
      const latest = await orderRepository.findById(id);
      if (!latest) throw notFoundError(productionOrderNotFoundMessage);
      throw conflictError("Only pending production orders can be deleted");
    }
  },

  async updateStatus(
    id: string,
    status: OrderStatus,
  ): Promise<ProductionOrder> {
    const existing = await orderRepository.findById(id);
    if (!existing) {
      throw notFoundError(productionOrderNotFoundMessage);
    }

    if (!isAllowedTransition(existing.status, status)) {
      throw validationError(
        `Invalid status transition from ${existing.status} to ${status}`,
      );
    }

    const updateResult = await orderRepository.updateStatus(
      id,
      existing.status,
      status,
    );
    if (updateResult.count === 1) {
      const updated = await orderRepository.findById(id);
      if (!updated) throw notFoundError(productionOrderNotFoundMessage);
      return mapOrder(updated);
    }

    const latest = await orderRepository.findById(id);
    if (!latest) throw notFoundError(productionOrderNotFoundMessage);
    if (!isAllowedTransition(latest.status, status)) {
      throw validationError(
        `Invalid status transition from ${latest.status} to ${status}`,
      );
    }
    throw conflictError("Production order status changed concurrently");
  },
};
