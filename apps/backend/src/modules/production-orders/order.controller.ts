import type { Request, Response } from "express";
import { orderService } from "./order.service.js";
import {
  createOrderSchema,
  orderIdSchema,
  orderListSchema,
  updateOrderSchema,
} from "./order.validation.js";

export const orderController = {
  async list(request: Request, response: Response): Promise<void> {
    const input = orderListSchema.parse(request.query);
    const result = await orderService.list(input);
    response.json({
      success: true,
      data: result.items,
      pagination: result.pagination,
      summary: result.summary,
    });
  },

  async create(request: Request, response: Response): Promise<void> {
    const input = createOrderSchema.parse(request.body);
    const order = await orderService.create(input);
    response.status(201).json({
      success: true,
      data: order,
      message: "Order created successfully",
    });
  },

  async updateStatus(request: Request, response: Response): Promise<void> {
    const { id } = orderIdSchema.parse(request.params);
    const { status } = updateOrderSchema.parse(request.body);
    const order = await orderService.updateStatus(id, status);
    response.json({
      success: true,
      data: order,
      message: "Order status updated successfully",
    });
  },
};
