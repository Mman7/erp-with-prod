import { z } from "zod";
import {
  paginationSchema,
  productionOrderSchema,
  type CreateOrderPayload,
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
  async list(query: OrderListQuery): Promise<OrderListResult> {
    if (useMockData) return mockOrderService.list(query);

    const params: Record<string, string | number> = {
      page: query.page,
      pageSize: query.pageSize,
    };
    if (query.search?.trim()) params.search = query.search.trim();
    if (query.status && query.status !== "ALL") params.status = query.status;

    const response = await apiClient.get<unknown>("/orders", { params });
    const envelope = unwrapEnvelope(response, orderListEnvelopeSchema);
    return {
      orders: envelope.data,
      pagination: envelope.pagination,
      summary: envelope.summary,
    };
  },

  async create(payload: CreateOrderPayload): Promise<ProductionOrder> {
    if (useMockData) return mockOrderService.create(payload);
    const response = await apiClient.post<unknown>("/orders", payload);
    return unwrapData(response, productionOrderSchema);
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
