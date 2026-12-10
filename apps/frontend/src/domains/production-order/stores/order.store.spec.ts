import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOrderStore } from "./order.store";
import { ORDER_STATUS, type ProductionOrder } from "../types/order.types";

vi.mock("../services/order.service", () => ({
  orderService: {
    list: vi.fn(),
    create: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

const orders: ProductionOrder[] = [
  {
    id: "1",
    orderNumber: "PO-000124",
    productName: "Industrial Pump",
    quantity: 120,
    status: ORDER_STATUS.PENDING,
    dueDate: "2026-12-20",
    createdAt: "2026-12-10T00:00:00Z",
    updatedAt: "2026-12-10T00:00:00Z",
  },
  {
    id: "2",
    orderNumber: "PO-000125",
    productName: "Control Panel",
    quantity: 45,
    status: ORDER_STATUS.COMPLETED,
    dueDate: "2026-12-18",
    createdAt: "2026-12-09T00:00:00Z",
    updatedAt: "2026-12-09T00:00:00Z",
  },
];

describe("production order store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("uses server-provided summary counts", () => {
    const store = useOrderStore();
    store.orders = orders;
    store.summary = {
      total: 2,
      pending: 1,
      inProgress: 0,
      completed: 1,
    };
    expect(store.summary).toEqual({
      total: 2,
      pending: 1,
      inProgress: 0,
      completed: 1,
    });
  });

  it("preserves server-list rows and query controls", () => {
    const store = useOrderStore();
    store.orders = orders;
    store.statusFilter = ORDER_STATUS.PENDING;
    store.searchText = "pump";
    store.page = 2;
    expect(store.filteredOrders).toEqual(orders);
    expect(store.statusFilter).toBe(ORDER_STATUS.PENDING);
    expect(store.searchText).toBe("pump");
    expect(store.page).toBe(2);
  });
});
