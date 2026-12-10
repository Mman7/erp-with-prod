import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { orderRouter } from "./modules/production-orders/order.routes.js";
import { errorHandler } from "./shared/middleware/error-handler.js";
import { csrfProtection } from "./shared/middleware/csrf.js";
import { notFoundHandler } from "./shared/middleware/not-found.js";

export function createApp(): express.Express {
  const app = express();

  // Render sits behind one reverse proxy and forwards the original client IP.
  app.set("trust proxy", 1);

  app.use(helmet());

  const apiLimiter = rateLimit({
    skip: () =>
      env.NODE_ENV === "test" && process.env.ENABLE_RATE_LIMIT_TESTS !== "true",
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests",
      code: "RATE_LIMIT_EXCEEDED",
    },
  });
  app.use("/api", apiLimiter);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || origin === env.FRONTEND_URL) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "100kb" }));
  app.use(csrfProtection);

  /**
   * @openapi
   * /api/health:
   *   get:
   *     tags: [Health]
   *     summary: Check API health
   *     responses:
   *       200:
   *         description: API is healthy
   */
  app.get("/api/health", (_request, response) => {
    response.json({ success: true, data: { status: "ok" } });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/orders", orderRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
