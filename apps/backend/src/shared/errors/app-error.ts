export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "PAYLOAD_TOO_LARGE";
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: AppErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function validationError(message = "Invalid request data"): AppError {
  return new AppError(400, "VALIDATION_ERROR", message);
}

export function unauthenticatedError(
  message = "Authentication required",
): AppError {
  return new AppError(401, "UNAUTHENTICATED", message);
}

export function forbiddenError(message = "Forbidden"): AppError {
  return new AppError(403, "FORBIDDEN", message);
}

export function payloadTooLargeError(
  message = "Request body is too large",
): AppError {
  return new AppError(413, "PAYLOAD_TOO_LARGE", message);
}

export function notFoundError(message = "Resource not found"): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

export function conflictError(message: string): AppError {
  return new AppError(409, "CONFLICT", message);
}
