import { z } from "zod";
import {
  ORDER_STATUS,
  type CreateOrderPayload,
  type OrderListQuery,
  type OrderListResult,
  type ProductionOrder,
  type UpdateOrderPayload,
} from "../types/order.types";

const MOCK_STORAGE_KEY = "sudu-ai-production-orders";

const storedOrderSchema = z.array(
  z
    .object({
      id: z.string().min(1),
      orderNumber: z.string().min(1),
      productName: z.string().min(1),
      quantity: z.number().int().positive(),
      status: z.enum([
        ORDER_STATUS.PENDING,
        ORDER_STATUS.IN_PROGRESS,
        ORDER_STATUS.COMPLETED,
      ]),
      dueDate: z.iso.date(),
      createdAt: z.iso.datetime(),
      updatedAt: z.iso.datetime(),
    })
    .strict(),
);

const mockOrders: ProductionOrder[] = [
  {
    id: "ord-001",
    orderNumber: "PO-000124",
    productName: "Industrial Water Pump",
    quantity: 120,
    status: ORDER_STATUS.IN_PROGRESS,
    dueDate: "2026-12-12",
    createdAt: "2026-12-08T09:15:00.000Z",
    updatedAt: "2026-12-09T10:30:00.000Z",
  },
  {
    id: "ord-002",
    orderNumber: "PO-000125",
    productName: "Stainless Steel Valve",
    quantity: 300,
    status: ORDER_STATUS.PENDING,
    dueDate: "2026-12-14",
    createdAt: "2026-12-08T11:20:00.000Z",
    updatedAt: "2026-12-08T11:20:00.000Z",
  },
  {
    id: "ord-003",
    orderNumber: "PO-000126",
    productName: "Control Panel Assembly",
    quantity: 45,
    status: ORDER_STATUS.COMPLETED,
    dueDate: "2026-12-08",
    createdAt: "2026-12-05T08:00:00.000Z",
    updatedAt: "2026-12-08T16:45:00.000Z",
  },
  {
    id: "ord-004",
    orderNumber: "PO-000127",
    productName: "Hydraulic Connector",
    quantity: 800,
    status: ORDER_STATUS.IN_PROGRESS,
    dueDate: "2026-12-10",
    createdAt: "2026-12-07T13:10:00.000Z",
    updatedAt: "2026-12-09T08:40:00.000Z",
  },
  {
    id: "ord-005",
    orderNumber: "PO-000128",
    productName: "Motor Housing",
    quantity: 160,
    status: ORDER_STATUS.PENDING,
    dueDate: "2026-12-18",
    createdAt: "2026-12-09T07:30:00.000Z",
    updatedAt: "2026-12-09T07:30:00.000Z",
  },
  {
    id: "ord-006",
    orderNumber: "PO-000129",
    productName: "Pressure Sensor Unit",
    quantity: 75,
    status: ORDER_STATUS.PENDING,
    dueDate: "2026-12-20",
    createdAt: "2026-12-09T14:05:00.000Z",
    updatedAt: "2026-12-09T14:05:00.000Z",
  },
];

function wait(): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, 220);
  });
}

function readOrders(): ProductionOrder[] {
  const stored = globalThis.localStorage.getItem(MOCK_STORAGE_KEY);
  if (!stored) return [...mockOrders];

  try {
    const persistedValue: unknown = JSON.parse(stored);
    const parsedOrders = storedOrderSchema.safeParse(persistedValue);
    if (parsedOrders.success) return parsedOrders.data;
  } catch (error) {
    console.warn("Ignoring invalid saved production orders.", error);
  }

  globalThis.localStorage.removeItem(MOCK_STORAGE_KEY);
  return [...mockOrders];
}

function saveOrders(orders: ProductionOrder[]): void {
  globalThis.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(orders));
}

function nextOrderNumber(orders: ProductionOrder[]): string {
  const numbers = orders
    .map((order) => Number(order.orderNumber.replace("PO-", "")))
    .filter(Number.isFinite);
  const next = Math.max(129, ...numbers) + 1;
  return `PO-${String(next).padStart(6, "0")}`;
}

export const mockOrderService = {
  async list(query: OrderListQuery): Promise<OrderListResult> {
    await wait();
    const search = query.search?.trim().toLowerCase();
    const filtered = readOrders().filter((order) => {
      const matchesSearch =
        !search ||
        order.orderNumber.toLowerCase().includes(search) ||
        order.productName.toLowerCase().includes(search);
      const matchesStatus =
        !query.status ||
        query.status === "ALL" ||
        order.status === query.status;
      return matchesSearch && matchesStatus;
    });

    const page = query.page;
    const pageSize = query.pageSize;
    const start = (page - 1) * pageSize;
    return {
      orders: filtered.slice(start, start + pageSize),
      pagination: { page, pageSize, total: filtered.length },
      summary: {
        total: filtered.length,
        pending: filtered.filter(
          (order) => order.status === ORDER_STATUS.PENDING,
        ).length,
        inProgress: filtered.filter(
          (order) => order.status === ORDER_STATUS.IN_PROGRESS,
        ).length,
        completed: filtered.filter(
          (order) => order.status === ORDER_STATUS.COMPLETED,
        ).length,
      },
    };
  },

  async create(payload: CreateOrderPayload): Promise<ProductionOrder> {
    await wait();
    const orders = readOrders();
    const now = new Date().toISOString();
    const created: ProductionOrder = {
      id: `ord-${String(Date.now())}`,
      orderNumber: nextOrderNumber(orders),
      productName: payload.productName,
      quantity: payload.quantity,
      status: ORDER_STATUS.PENDING,
      dueDate: payload.dueDate,
      createdAt: now,
      updatedAt: now,
    };
    saveOrders([created, ...orders]);
    return created;
  },

  async updateStatus(
    id: string,
    payload: UpdateOrderPayload,
  ): Promise<ProductionOrder> {
    await wait();
    const orders = readOrders();
    const existing = orders.find((order) => order.id === id);
    if (!existing) throw new Error("The requested order could not be found.");
    const updated: ProductionOrder = {
      ...existing,
      status: payload.status,
      updatedAt: new Date().toISOString(),
    };
    saveOrders(orders.map((order) => (order.id === id ? updated : order)));
    return updated;
  },

  async health(): Promise<{ status: string }> {
    await wait();
    return { status: "ok" };
  },
};
