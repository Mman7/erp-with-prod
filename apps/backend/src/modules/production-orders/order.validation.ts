import { z } from "zod";
import { ORDER_STATUSES } from "./order.types.js";

const calendarDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === (month ?? 1) - 1 &&
      date.getUTCDate() === day
    );
  }, "Due date must be a real calendar date");

export const createOrderSchema = z
  .object({
    productName: z.string().trim().min(1).max(120),
    quantity: z.number().int().positive().max(1_000_000),
    dueDate: calendarDateSchema,
  })
  .strict();

export const editOrderSchema = z
  .object({
    productName: z.string().trim().min(1).max(120),
    quantity: z.number().int().positive().max(1_000_000),
    dueDate: calendarDateSchema,
  })
  .strict();

export const updateOrderSchema = z
  .object({
    status: z.enum(ORDER_STATUSES),
  })
  .strict();

export const orderIdSchema = z
  .object({
    id: z.uuid(),
  })
  .strict();

export const orderListSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    status: z.enum(ORDER_STATUSES).optional(),
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type EditOrderInput = z.infer<typeof editOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type OrderListInput = z.infer<typeof orderListSchema>;
