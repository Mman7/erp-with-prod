import axios, { AxiosError, type AxiosInstance } from "axios";
import type {
  ApiEnvelope,
  ApiErrorShape,
} from "@/domains/production-order/types/order.types";

export class ApiError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    const responseData = error.response?.data as
      Partial<ApiEnvelope<unknown>> | undefined;
    if (typeof responseData?.message === "string") {
      return new ApiError(responseData.message, responseData.code);
    }
    if (error.response?.status === 404) {
      return new ApiError(
        "The requested order could not be found.",
        "NOT_FOUND",
      );
    }
    if (!error.response) {
      return new ApiError(
        "Cannot reach the API. Check that the backend is running.",
        "NETWORK_ERROR",
      );
    }
  }
  if (error instanceof ApiError) return error;
  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError("An unexpected error occurred.", "UNEXPECTED_ERROR");
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

export function unwrapData<T>(response: { data: ApiEnvelope<T> }): T {
  if (!response.data.success || typeof response.data.success !== "boolean") {
    throw new ApiError(
      response.data.message ?? "The API returned an invalid response.",
    );
  }
  return response.data.data;
}

export function toApiErrorShape(error: unknown): ApiErrorShape {
  const normalized = normalizeApiError(error);
  return { message: normalized.message, code: normalized.code };
}
