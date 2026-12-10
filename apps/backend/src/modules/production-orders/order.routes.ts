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
  editOrderSchema,
  orderIdSchema,
  orderListSchema,
  updateOrderSchema,
} from "./order.validation.js";

export const orderRouter = Router();

orderRouter.use(authenticate);

/**
 * @openapi
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: List production orders
 *     security:
 *       - authToken: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Production orders
 */
orderRouter.get(
  "/",
  validateQuery(orderListSchema),
  asyncHandler(async (request, response) => {
    await orderController.list(request, response);
  }),
);
/**
 * @openapi
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create a production order
 *     security:
 *       - authToken: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productName, quantity, dueDate]
 *             properties:
 *               productName:
 *                 type: string
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               dueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Order created
 */
orderRouter.post(
  "/",
  validateBody(createOrderSchema),
  asyncHandler(async (request, response) => {
    await orderController.create(request, response);
  }),
);
/**
 * @openapi
 * /api/orders/{id}:
 *   patch:
 *     tags: [Orders]
 *     summary: Update an order status
 *     security:
 *       - authToken: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order updated
 */
/**
 * @openapi
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get a production order
 *     responses:
 *       200:
 *         description: Production order details
 *       404:
 *         description: Order not found
 */
orderRouter.get(
  "/:id",
  validateParams(orderIdSchema),
  asyncHandler(async (request, response) => {
    await orderController.getById(request, response);
  }),
);

/**
 * @openapi
 * /api/orders/{id}:
 *   put:
 *     tags: [Orders]
 *     summary: Edit a production order
 *     responses:
 *       200:
 *         description: Order edited
 *       409:
 *         description: Completed order cannot be edited
 */
orderRouter.put(
  "/:id",
  validateParams(orderIdSchema),
  validateBody(editOrderSchema),
  asyncHandler(async (request, response) => {
    await orderController.edit(request, response);
  }),
);

/**
 * @openapi
 * /api/orders/{id}:
 *   delete:
 *     tags: [Orders]
 *     summary: Delete a pending production order
 *     responses:
 *       200:
 *         description: Order deleted
 *       409:
 *         description: Order cannot be deleted in its current status
 */
orderRouter.delete(
  "/:id",
  validateParams(orderIdSchema),
  asyncHandler(async (request, response) => {
    await orderController.delete(request, response);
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
