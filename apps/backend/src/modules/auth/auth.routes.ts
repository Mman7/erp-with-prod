import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/async-handler.js";
import { authenticate } from "../../shared/middleware/authenticate.js";
import { issueCsrfToken } from "../../shared/middleware/csrf.js";
import { validateBody } from "../../shared/middleware/validate.js";
import rateLimit from "express-rate-limit";
import { authController } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

export const authRouter = Router();

const authLimiter = rateLimit({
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

authRouter.get("/csrf", issueCsrfToken);
authRouter.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (request, response) => {
    await authController.register(request, response);
  }),
);
authRouter.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (request, response) => {
    await authController.login(request, response);
  }),
);
authRouter.post(
  "/logout",
  authenticate,
  asyncHandler((request, response) => {
    authController.logout(request, response);
  }),
);
authRouter.get(
  "/me",
  authenticate,
  asyncHandler(async (request, response) => {
    await authController.me(request, response);
  }),
);
