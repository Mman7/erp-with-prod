import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOrderStore } from "./order.store";
import { ORDER_STATUS, type ProductionOrder } from "../types/order.types";

const { listMock } = vi.hoisted(() => ({ listMock: vi.fn() }));

vi.mock("../services/order.service", () => ({
  orderService: {
    list: listMock,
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
    createdBy: { id: "user-demo", email: "demo@example.com" },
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
    createdBy: { id: "user-planner", email: "planner@example.com" },
    createdAt: "2026-12-09T00:00:00Z",
    updatedAt: "2026-12-09T00:00:00Z",
  },
];

describe("production order store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    listMock.mockReset();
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

  it("ignores stale list responses", async () => {
    let resolveFirst:
      | ((value: {
          orders: ProductionOrder[];
          pagination: { page: number; pageSize: number; total: number };
          summary: {
            total: number;
            pending: number;
            inProgress: number;
            completed: number;
          };
        }) => void)
      | undefined;
    let resolveSecond:
      | ((value: {
          orders: ProductionOrder[];
          pagination: { page: number; pageSize: number; total: number };
          summary: {
            total: number;
            pending: number;
            inProgress: number;
            completed: number;
          };
        }) => void)
      | undefined;

    listMock
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve;
          }),
      );

    const store = useOrderStore();
    const firstFetch = store.fetchOrders();
    store.searchText = "new query";
    const secondFetch = store.fetchOrders();

    const completedOrder = orders[1];
    const pendingOrder = orders[0];
    if (!completedOrder || !pendingOrder)
      throw new Error("Test orders missing");

    resolveSecond?.({
      orders: [completedOrder],
      pagination: { page: 1, pageSize: 20, total: 1 },
      summary: { total: 1, pending: 0, inProgress: 0, completed: 1 },
    });
    await secondFetch;

    resolveFirst?.({
      orders: [pendingOrder],
      pagination: { page: 1, pageSize: 20, total: 1 },
      summary: { total: 1, pending: 1, inProgress: 0, completed: 0 },
    });
    await firstFetch;

    expect(store.orders).toEqual([completedOrder]);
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
