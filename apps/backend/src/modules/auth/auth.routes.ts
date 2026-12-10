import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/async-handler.js";
import { authenticate } from "../../shared/middleware/authenticate.js";
import { issueCsrfToken } from "../../shared/middleware/csrf.js";
import { validateBody } from "../../shared/middleware/validate.js";
import rateLimit from "express-rate-limit";
import { env } from "../../config/env.js";
import { authController } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

export const authRouter = Router();

const authLimiter = rateLimit({
  skip: () =>
    env.NODE_ENV === "test" && process.env.ENABLE_RATE_LIMIT_TESTS !== "true",
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication requests",
    code: "RATE_LIMITED",
  },
});

/**
 * @openapi
 * /api/auth/csrf:
 *   get:
 *     tags: [Auth]
 *     summary: Issue a CSRF token
 *     responses:
 *       200:
 *         description: CSRF token issued
 */
authRouter.get("/csrf", issueCsrfToken);

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, confirmPassword]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 8
 *               confirmPassword:
 *                 type: string
 *                 minLength: 8
 *     responses:
 *       201:
 *         description: User registered
 */
authRouter.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (request, response) => {
    await authController.register(request, response);
  }),
);
/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
authRouter.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (request, response) => {
    await authController.login(request, response);
  }),
);
/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Log out
 *     security:
 *       - authToken: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
authRouter.post(
  "/logout",
  authenticate,
  asyncHandler((request, response) => {
    authController.logout(request, response);
  }),
);
/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get the current user
 *     security:
 *       - authToken: []
 *     responses:
 *       200:
 *         description: Current user
 */
authRouter.get(
  "/me",
  authenticate,
  asyncHandler(async (request, response) => {
    await authController.me(request, response);
  }),
);
