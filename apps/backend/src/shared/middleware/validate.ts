import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { validationError } from "../errors/app-error.js";

function formatIssues(error: {
  issues: { path: PropertyKey[]; message: string }[];
}): string {
  return error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
}

export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      next(validationError(formatIssues(result.error)));
      return;
    }
    request.body = result.data;
    next();
  };
}

export function validateParams<T>(schema: ZodType<T>): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const result = schema.safeParse(request.params);
    if (!result.success) {
      next(validationError(formatIssues(result.error)));
      return;
    }
    Object.assign(request.params, result.data);
    next();
  };
}

export function validateQuery<T>(schema: ZodType<T>): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const result = schema.safeParse(request.query);
    if (!result.success) {
      next(validationError(formatIssues(result.error)));
      return;
    }
    Object.assign(request.query, result.data);
    next();
  };
}
