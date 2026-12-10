import { z } from "zod";
import { apiClient, unwrapData } from "@/shared/services/api-client";
import {
  safeUserSchema,
  type AuthCredentials,
  type SafeUser,
} from "../types/auth.types";

const authResultSchema = z.object({ user: safeUserSchema }).strict();

export const authService = {
  async register(credentials: AuthCredentials): Promise<SafeUser> {
    const response = await apiClient.post<unknown>(
      "/auth/register",
      credentials,
    );
    return unwrapData(response, authResultSchema).user;
  },

  async login(credentials: AuthCredentials): Promise<SafeUser> {
    const response = await apiClient.post<unknown>("/auth/login", credentials);
    return unwrapData(response, authResultSchema).user;
  },

  async me(): Promise<SafeUser> {
    const response = await apiClient.get<unknown>("/auth/me");
    return unwrapData(response, authResultSchema).user;
  },

  async logout(): Promise<void> {
    await apiClient.post<unknown>("/auth/logout");
  },
};
