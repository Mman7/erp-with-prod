import { defineStore } from "pinia";
import { orderService } from "../services/order.service";
import { getNextStatus } from "../utils/order.utils";
import {
  normalizeApiError,
  toApiErrorShape,
} from "@/shared/services/api-client";
import {
  ORDER_STATUS,
  type ApiErrorShape,
  type CreateOrderPayload,
  type ProductionOrder,
} from "../types/order.types";

type OrderStoreState = {
  orders: ProductionOrder[];
  isLoading: boolean;
  isCreating: boolean;
  updatingOrderId: string | null;
  listError: ApiErrorShape | null;
  mutationError: ApiErrorShape | null;
  searchText: string;
  statusFilter: "ALL" | ProductionOrder["status"];
};

export const useOrderStore = defineStore("production-orders", {
  state: (): OrderStoreState => ({
    orders: [],
    isLoading: false,
    isCreating: false,
    updatingOrderId: null,
    listError: null,
    mutationError: null,
    searchText: "",
    statusFilter: "ALL",
  }),
  getters: {
    summary(state): {
      total: number;
      pending: number;
      inProgress: number;
      completed: number;
    } {
      return {
        total: state.orders.length,
        pending: state.orders.filter(
          (order) => order.status === ORDER_STATUS.PENDING,
        ).length,
        inProgress: state.orders.filter(
          (order) => order.status === ORDER_STATUS.IN_PROGRESS,
        ).length,
        completed: state.orders.filter(
          (order) => order.status === ORDER_STATUS.COMPLETED,
        ).length,
      };
    },
    filteredOrders(state): ProductionOrder[] {
      const query = state.searchText.trim().toLowerCase();
      return state.orders.filter((order) => {
        const matchesStatus =
          state.statusFilter === "ALL" || order.status === state.statusFilter;
        const matchesQuery =
          !query ||
          order.orderNumber.toLowerCase().includes(query) ||
          order.productName.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      });
    },
  },
  actions: {
    async fetchOrders(): Promise<boolean> {
      this.isLoading = true;
      this.listError = null;
      try {
        this.orders = await orderService.list();
        return true;
      } catch (error) {
        this.listError = toApiErrorShape(normalizeApiError(error));
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    async createOrder(payload: CreateOrderPayload): Promise<boolean> {
      if (this.isCreating) return false;
      this.isCreating = true;
      this.mutationError = null;
      try {
        const created = await orderService.create(payload);
        this.orders = [created, ...this.orders];
        return true;
      } catch (error) {
        this.mutationError = toApiErrorShape(normalizeApiError(error));
        return false;
      } finally {
        this.isCreating = false;
      }
    },
    async updateOrderStatus(id: string): Promise<boolean> {
      if (this.updatingOrderId !== null) return false;
      const order = this.orders.find((item) => item.id === id);
      if (!order) return false;
      const nextStatus = getNextStatus(order.status);
      if (!nextStatus) return false;
      this.updatingOrderId = id;
      this.mutationError = null;
      try {
        const updated = await orderService.updateStatus(id, {
          status: nextStatus,
        });
        this.orders = this.orders.map((item) =>
          item.id === id ? updated : item,
        );
        return true;
      } catch (error) {
        this.mutationError = toApiErrorShape(normalizeApiError(error));
        return false;
      } finally {
        this.updatingOrderId = null;
      }
    },
  },
});
