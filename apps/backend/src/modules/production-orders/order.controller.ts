import type { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../shared/middleware/authenticate.js";
import { orderService } from "./order.service.js";
import {
  createOrderSchema,
  editOrderSchema,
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
    const createdById = getAuthenticatedUserId(request);
    const order = await orderService.create(input, createdById);
    response.status(201).json({
      success: true,
      data: order,
      message: "Order created successfully",
    });
  },

  async getById(request: Request, response: Response): Promise<void> {
    const { id } = orderIdSchema.parse(request.params);
    const order = await orderService.getById(id);
    response.json({
      success: true,
      data: order,
    });
  },

  async edit(request: Request, response: Response): Promise<void> {
    const { id } = orderIdSchema.parse(request.params);
    const input = editOrderSchema.parse(request.body);
    const order = await orderService.edit(id, input);
    response.json({
      success: true,
      data: order,
      message: "Order updated successfully",
    });
  },

  async delete(request: Request, response: Response): Promise<void> {
    const { id } = orderIdSchema.parse(request.params);
    await orderService.delete(id);
    response.json({
      success: true,
      data: null,
      message: "Order deleted successfully",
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
