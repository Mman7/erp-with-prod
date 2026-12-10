import { z } from "zod";
import {
  paginationSchema,
  productionOrderSchema,
  type CreateOrderPayload,
  type EditOrderPayload,
  type OrderListQuery,
  type OrderListResult,
  type ProductionOrder,
  type UpdateOrderPayload,
} from "../types/order.types";
import {
  apiClient,
  unwrapData,
  unwrapEnvelope,
} from "@/shared/services/api-client";
import { mockOrderService } from "./mock-order.service";

const useMockData = import.meta.env.VITE_USE_MOCK_DATA === "true";

const orderListEnvelopeSchema = z
  .object({
    success: z.literal(true),
    data: z.array(productionOrderSchema),
    pagination: paginationSchema,
    summary: z
      .object({
        total: z.number().int().nonnegative(),
        pending: z.number().int().nonnegative(),
        inProgress: z.number().int().nonnegative(),
        completed: z.number().int().nonnegative(),
      })
      .strict(),
  })
  .strict();

export const orderService = {
  async list(
    query: OrderListQuery,
    signal?: AbortSignal,
  ): Promise<OrderListResult> {
    if (useMockData) return mockOrderService.list(query);

    const params: Record<string, string | number> = {
      page: query.page,
      pageSize: query.pageSize,
    };
    if (query.search?.trim()) params.search = query.search.trim();
    if (query.status && query.status !== "ALL") params.status = query.status;

    const response = await apiClient.get<unknown>("/orders", {
      params,
      signal,
    });
    const envelope = unwrapEnvelope(response, orderListEnvelopeSchema);
    return {
      orders: envelope.data,
      pagination: envelope.pagination,
      summary: envelope.summary,
    };
  },

  async getById(id: string): Promise<ProductionOrder> {
    if (useMockData) {
      const result = await mockOrderService.list({ page: 1, pageSize: 100 });
      const order = result.orders.find((item) => item.id === id);
      if (!order) throw new Error("Production order not found");
      return order;
    }
    const response = await apiClient.get<unknown>(
      `/orders/${encodeURIComponent(id)}`,
    );
    return unwrapData(response, productionOrderSchema);
  },

  async create(payload: CreateOrderPayload): Promise<ProductionOrder> {
    if (useMockData) return mockOrderService.create(payload);
    const response = await apiClient.post<unknown>("/orders", payload);
    return unwrapData(response, productionOrderSchema);
  },

  async edit(id: string, payload: EditOrderPayload): Promise<ProductionOrder> {
    if (useMockData) {
      const order = await mockOrderService.getById(id);
      if (order.status === "COMPLETED") {
        throw new Error("Completed production orders cannot be edited");
      }
      return mockOrderService.edit(id, payload);
    }
    const response = await apiClient.put<unknown>(
      `/orders/${encodeURIComponent(id)}`,
      payload,
    );
    return unwrapData(response, productionOrderSchema);
  },

  async delete(id: string): Promise<void> {
    if (useMockData) return mockOrderService.delete(id);
    await apiClient.delete<unknown>(`/orders/${encodeURIComponent(id)}`);
  },

  async updateStatus(
    id: string,
    payload: UpdateOrderPayload,
  ): Promise<ProductionOrder> {
    if (useMockData) return mockOrderService.updateStatus(id, payload);
    const response = await apiClient.patch<unknown>(
      `/orders/${encodeURIComponent(id)}`,
      payload,
    );
    return unwrapData(response, productionOrderSchema);
  },

  async health(): Promise<unknown> {
    if (useMockData) return mockOrderService.health();
    const response = await apiClient.get<unknown>("/health");
    return unwrapData(response, z.object({ status: z.string() }));
  },
};
