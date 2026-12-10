import { z } from "zod";

export const ORDER_STATUS = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
} as const;

export const orderStatusSchema = z.enum([
  ORDER_STATUS.PENDING,
  ORDER_STATUS.IN_PROGRESS,
  ORDER_STATUS.COMPLETED,
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const productionOrderSchema = z
  .object({
    id: z.string().min(1),
    orderNumber: z.string().min(1),
    productName: z.string().min(1),
    quantity: z.number().int().positive(),
    status: orderStatusSchema,
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    createdBy: z
      .object({
        id: z.string().min(1),
        email: z.email(),
      })
      .strict(),
  })
  .strict();

export type ProductionOrder = z.infer<typeof productionOrderSchema>;

export type OrderSummary = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
};

export const paginationSchema = z
  .object({
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    total: z.number().int().nonnegative(),
  })
  .strict();

export type Pagination = z.infer<typeof paginationSchema>;

export type OrderListQuery = {
  search?: string;
  status?: OrderStatus | "ALL";
  page: number;
  pageSize: number;
};

export type OrderListResult = {
  orders: ProductionOrder[];
  pagination: Pagination;
  summary: OrderSummary;
};

export type CreateOrderPayload = {
  productName: string;
  quantity: number;
  dueDate: string;
};

export type EditOrderPayload = {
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
