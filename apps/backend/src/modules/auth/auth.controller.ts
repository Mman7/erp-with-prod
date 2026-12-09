import type { Request, Response } from "express";
import { getAuthenticatedUserId } from "../../shared/middleware/authenticate.js";
import {
  authCookieName,
  authCookieOptions,
} from "../../shared/utils/cookies.js";
import { authService } from "./auth.service.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

export const authController = {
  async register(request: Request, response: Response): Promise<void> {
    const input = registerSchema.parse(request.body);
    const result = await authService.register(input);
    response.cookie(authCookieName, result.token, authCookieOptions());
    response.status(201).json({
      success: true,
      data: { user: result.user },
      message: "Registration successful",
    });
  },

  async login(request: Request, response: Response): Promise<void> {
    const input = loginSchema.parse(request.body);
    const result = await authService.login(input);
    response.cookie(authCookieName, result.token, authCookieOptions());
    response.json({
      success: true,
      data: { user: result.user },
      message: "Login successful",
    });
  },

  logout(_request: Request, response: Response): void {
    response.clearCookie(authCookieName, authCookieOptions());
    response.json({ success: true, data: null, message: "Logout successful" });
  },

  async me(request: Request, response: Response): Promise<void> {
    const userId = getAuthenticatedUserId(request);
    const user = await authService.getCurrentUser(userId);
    response.json({ success: true, data: { user } });
  },
};
