export const ORDER_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type ProductionOrder = {
  id: string;
  orderNumber: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    email: string;
  };
};

export type CreateOrderInput = {
  productName: string;
  quantity: number;
  dueDate: string;
};

export type UpdateOrderInput = {
  status: OrderStatus;
};

export type OrderListInput = {
  search?: string;
  status?: OrderStatus;
  page: number;
  pageSize: number;
};
