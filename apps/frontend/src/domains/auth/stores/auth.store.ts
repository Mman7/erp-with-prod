import { defineStore } from "pinia";
import { authService } from "../services/auth.service";
import type { AuthCredentials, SafeUser } from "../types/auth.types";
import { ApiError, toApiErrorShape } from "@/shared/services/api-client";
import type { ApiErrorShape } from "@/domains/production-order/types/order.types";

type AuthStoreState = {
  user: SafeUser | null;
  isRestoringSession: boolean;
  isSubmitting: boolean;
  error: ApiErrorShape | null;
  sessionRestored: boolean;
};

let restorePromise: Promise<SafeUser | null> | null = null;

export const useAuthStore = defineStore("auth", {
  state: (): AuthStoreState => ({
    user: null,
    isRestoringSession: false,
    isSubmitting: false,
    error: null,
    sessionRestored: false,
  }),
  getters: {
    isAuthenticated: (state) => state.user !== null,
  },
  actions: {
    async restoreSession(): Promise<SafeUser | null> {
      if (this.sessionRestored) return this.user;
      if (restorePromise) return restorePromise;

      this.isRestoringSession = true;
      restorePromise = authService
        .me()
        .then((user) => {
          this.user = user;
          return user;
        })
        .catch((error: unknown) => {
          if (error instanceof ApiError && error.code === "UNAUTHENTICATED") {
            this.user = null;
            return null;
          }
          this.user = null;
          this.error = toApiErrorShape(error);
          return null;
        })
        .finally(() => {
          this.isRestoringSession = false;
          this.sessionRestored = true;
          restorePromise = null;
        });

      return restorePromise;
    },
    async login(credentials: AuthCredentials): Promise<boolean> {
      return this.submit(() => authService.login(credentials));
    },
    async register(credentials: AuthCredentials): Promise<boolean> {
      return this.submit(() => authService.register(credentials));
    },
    async submit(operation: () => Promise<SafeUser>): Promise<boolean> {
      if (this.isSubmitting) return false;
      this.isSubmitting = true;
      this.error = null;
      try {
        this.user = await operation();
        this.sessionRestored = true;
        return true;
      } catch (error) {
        this.error = toApiErrorShape(error);
        return false;
      } finally {
        this.isSubmitting = false;
      }
    },
    async logout(): Promise<void> {
      try {
        await authService.logout();
      } finally {
        this.user = null;
        this.sessionRestored = true;
        this.error = null;
      }
    },
  },
});
