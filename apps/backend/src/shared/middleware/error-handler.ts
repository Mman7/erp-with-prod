import type { ErrorRequestHandler } from "express";
import { env } from "../../config/env.js";
import { AppError, payloadTooLargeError } from "../errors/app-error.js";

function isPayloadTooLargeError(error: unknown): boolean {
  return (
    Reflect.get(error as object, "status") === 413 ||
    Reflect.get(error as object, "type") === "entity.too.large"
  );
}

function isMalformedJsonError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    Reflect.get(error, "status") === 400 &&
    Reflect.get(error, "type") === "entity.parse.failed"
  );
}

function getErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return undefined;
  }

  const code: unknown = Reflect.get(error, "code");
  return typeof code === "string" ? code : undefined;
}

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
): void => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (isPayloadTooLargeError(error)) {
    const appError = payloadTooLargeError();
    response.status(appError.statusCode).json({
      success: false,
      message: appError.message,
      code: appError.code,
    });
    return;
  }

  if (isMalformedJsonError(error)) {
    response.status(400).json({
      success: false,
      message: "Request body must contain valid JSON",
      code: "VALIDATION_ERROR",
    });
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      success: false,
      message: error.message,
      code: error.code,
    });
    return;
  }

  if (env.NODE_ENV !== "production") {
    console.error(error);
  } else {
    console.error("Unhandled API error", {
      name: error instanceof Error ? error.name : typeof error,
      code: getErrorCode(error),
    });
  }

  response.status(500).json({
    success: false,
    message: "An unexpected error occurred",
    code: "INTERNAL_ERROR",
  });
};
