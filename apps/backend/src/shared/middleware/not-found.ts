import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.js";

export const notFoundHandler: RequestHandler = (
  _request,
  _response,
  next,
): void => {
  next(notFoundError("Endpoint not found"));
};
