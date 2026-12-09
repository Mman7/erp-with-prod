import { z } from "zod";
import {
  productionOrderSchema,
  type CreateOrderPayload,
  type ProductionOrder,
  type UpdateOrderPayload,
} from "../types/order.types";
import { apiClient, unwrapData } from "@/shared/services/api-client";
import { mockOrderService } from "./mock-order.service";

const useMockData = import.meta.env.VITE_USE_MOCK_DATA !== "false";

export const orderService = {
  async list(): Promise<ProductionOrder[]> {
    if (useMockData) return mockOrderService.list();
    const response = await apiClient.get<unknown>("/orders");
    return unwrapData(response, z.array(productionOrderSchema));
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
