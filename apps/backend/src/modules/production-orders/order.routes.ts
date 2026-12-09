import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/async-handler.js";
import { authenticate } from "../../shared/middleware/authenticate.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../shared/middleware/validate.js";
import { orderController } from "./order.controller.js";
import {
  createOrderSchema,
  orderIdSchema,
  orderListSchema,
  updateOrderSchema,
} from "./order.validation.js";

export const orderRouter = Router();

orderRouter.use(authenticate);
orderRouter.get(
  "/",
  validateQuery(orderListSchema),
  asyncHandler(async (request, response) => {
    await orderController.list(request, response);
  }),
);
orderRouter.post(
  "/",
  validateBody(createOrderSchema),
  asyncHandler(async (request, response) => {
    await orderController.create(request, response);
  }),
);
orderRouter.patch(
  "/:id",
  validateParams(orderIdSchema),
  validateBody(updateOrderSchema),
  asyncHandler(async (request, response) => {
    await orderController.updateStatus(request, response);
  }),
);
