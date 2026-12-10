import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { z, type ZodType } from "zod";
import type { ApiErrorShape } from "@/domains/production-order/types/order.types";

type CsrfRequestConfig = InternalAxiosRequestConfig & {
  _csrfRetry?: boolean;
};

export class ApiError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getApiErrorDetails(
  value: unknown,
): { message: string; code?: string } | undefined {
  if (!isRecord(value) || typeof value.message !== "string") {
    return undefined;
  }

  return {
    message: value.message,
    ...(typeof value.code === "string" ? { code: value.code } : {}),
  };
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    const responseError = getApiErrorDetails(error.response?.data);
    if (responseError) {
      return new ApiError(responseError.message, responseError.code);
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
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3300/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
  withCredentials: true,
});

let csrfToken: string | null = null;
let csrfTokenRequest: Promise<string> | null = null;

async function ensureCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  csrfTokenRequest ??= apiClient
    .get<unknown>("/auth/csrf")
    .then(
      (response) =>
        unwrapData(response, z.object({ csrfToken: z.string().min(32) }))
          .csrfToken,
    )
    .then((token) => {
      csrfToken = token;
      return token;
    })
    .finally(() => {
      csrfTokenRequest = null;
    });
  return csrfTokenRequest;
}

apiClient.interceptors.request.use(async (config) => {
  if (
    !["post", "put", "patch", "delete"].includes(
      config.method?.toLowerCase() ?? "",
    )
  ) {
    return config;
  }

  const token = await ensureCsrfToken();
  config.headers.set("X-CSRF-Token", token);
  return config;
});

function dispatchUnauthenticated(status: number | undefined): void {
  if (status === 401) {
    globalThis.dispatchEvent(new CustomEvent("app:unauthenticated"));
  }
}

function shouldRetryCsrf(
  status: number | undefined,
  responseData: unknown,
  config: CsrfRequestConfig,
): boolean {
  return (
    status === 403 &&
    isRecord(responseData) &&
    responseData.message === "Invalid CSRF token" &&
    !config._csrfRetry
  );
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!(error instanceof AxiosError) || !error.config) throw error;

    const status: number | undefined = error.response?.status;
    const responseData: unknown = error.response?.data as unknown;
    const config = error.config as CsrfRequestConfig;

    dispatchUnauthenticated(status);

    if (shouldRetryCsrf(status, responseData, config)) {
      csrfToken = null;
      config._csrfRetry = true;
      const token = await ensureCsrfToken();
      config.headers.set("X-CSRF-Token", token);
      return apiClient.request(config);
    }

    throw error;
  },
);

export function unwrapData<T>(
  response: { data: unknown },
  dataSchema: ZodType<T>,
): T {
  const envelope: unknown = response.data;
  if (
    !isRecord(envelope) ||
    envelope.success !== true ||
    !("data" in envelope)
  ) {
    throw new ApiError(
      getApiErrorDetails(envelope)?.message ??
        "The API returned an invalid response.",
    );
  }

  const parsedData = dataSchema.safeParse(envelope.data);
  if (!parsedData.success) {
    throw new ApiError(
      "The API returned data in an unexpected format.",
      "INVALID_RESPONSE",
    );
  }
  return parsedData.data;
}

export function unwrapEnvelope<T>(
  response: { data: unknown },
  envelopeSchema: ZodType<T>,
): T {
  const parsedEnvelope = envelopeSchema.safeParse(response.data);
  if (!parsedEnvelope.success) {
    throw new ApiError(
      "The API returned data in an unexpected format.",
      "INVALID_RESPONSE",
    );
  }
  return parsedEnvelope.data;
}

export function toApiErrorShape(error: unknown): ApiErrorShape {
  const normalized = normalizeApiError(error);
  return { message: normalized.message, code: normalized.code };
}
