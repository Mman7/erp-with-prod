import type { NextFunction, Request, RequestHandler, Response } from "express";

export function asyncHandler(
  handler: (
    request: Request,
    response: Response,
    next: NextFunction,
  ) => Promise<void> | void,
): RequestHandler {
  return (request, response, next): void => {
    try {
      const result = handler(request, response, next);
      if (result instanceof Promise) {
        void result.catch(next);
      }
    } catch (error) {
      next(error);
    }
  };
}
