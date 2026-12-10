import { defineStore } from "pinia";
import { orderService } from "../services/order.service";
import { getNextStatus } from "../utils/order.utils";
import { toApiErrorShape } from "@/shared/services/api-client";
import {
  type ApiErrorShape,
  type CreateOrderPayload,
  type OrderSummary,
  type Pagination,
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
  page: number;
  pageSize: number;
  pagination: Pagination;
  summary: OrderSummary;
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
    page: 1,
    pageSize: 20,
    pagination: { page: 1, pageSize: 20, total: 0 },
    summary: { total: 0, pending: 0, inProgress: 0, completed: 0 },
  }),
  getters: {
    filteredOrders(state): ProductionOrder[] {
      return state.orders;
    },
  },
  actions: {
    async fetchOrders(): Promise<boolean> {
      this.isLoading = true;
      this.listError = null;
      try {
        const result = await orderService.list({
          search: this.searchText,
          status: this.statusFilter,
          page: this.page,
          pageSize: this.pageSize,
        });
        this.orders = result.orders;
        this.pagination = result.pagination;
        this.summary = result.summary;
        if (
          result.orders.length === 0 &&
          result.pagination.total > 0 &&
          this.page > 1
        ) {
          this.page = Math.ceil(
            result.pagination.total / result.pagination.pageSize,
          );
          return await this.fetchOrders();
        }
        if (result.pagination.page !== this.page) {
          this.page = result.pagination.page;
        }
        return true;
      } catch (error) {
        this.listError = toApiErrorShape(error);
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
        await orderService.create(payload);
        await this.fetchOrders();
        return true;
      } catch (error) {
        this.mutationError = toApiErrorShape(error);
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
        await orderService.updateStatus(id, { status: nextStatus });
        await this.fetchOrders();
        return true;
      } catch (error) {
        this.mutationError = toApiErrorShape(error);
        return false;
      } finally {
        this.updatingOrderId = null;
      }
    },
  },
});
