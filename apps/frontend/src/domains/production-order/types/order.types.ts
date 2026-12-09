export const ORDER_STATUS = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export type ProductionOrder = {
  id: string;
  orderNumber: string;
  productName: string;
  quantity: number;
  status: OrderStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrderPayload = {
  productName: string;
  quantity: number;
  dueDate: string;
};

export type UpdateOrderPayload = {
  status: OrderStatus;
};

export type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  message?: string;
  code?: string;
};

export type ApiErrorShape = {
  message: string;
  code?: string;
};
