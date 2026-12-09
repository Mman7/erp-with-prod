import type {
  CreateOrderPayload,
  ProductionOrder,
  UpdateOrderPayload,
} from "../types/order.types";
import { apiClient, unwrapData } from "@/shared/services/api-client";
import { mockOrderService } from "./mock-order.service";

const useMockData = import.meta.env.VITE_USE_MOCK_DATA !== "false";

export const orderService = {
  async list(): Promise<ProductionOrder[]> {
    if (useMockData) return mockOrderService.list();
    const response = await apiClient.get<{
      success: boolean;
      data: ProductionOrder[];
      message?: string;
      code?: string;
    }>("/orders");
    return unwrapData(response);
  },

  async create(payload: CreateOrderPayload): Promise<ProductionOrder> {
    if (useMockData) return mockOrderService.create(payload);
    const response = await apiClient.post<{
      success: boolean;
      data: ProductionOrder;
      message?: string;
      code?: string;
    }>("/orders", payload);
    return unwrapData(response);
  },

  async updateStatus(
    id: string,
    payload: UpdateOrderPayload,
  ): Promise<ProductionOrder> {
    if (useMockData) return mockOrderService.updateStatus(id, payload);
    const response = await apiClient.patch<{
      success: boolean;
      data: ProductionOrder;
      message?: string;
      code?: string;
    }>(`/orders/${encodeURIComponent(id)}`, payload);
    return unwrapData(response);
  },

  async health(): Promise<unknown> {
    if (useMockData) return mockOrderService.health();
    const response = await apiClient.get<{ success: boolean; data: unknown }>(
      "/health",
    );
    return unwrapData(response);
  },
};
