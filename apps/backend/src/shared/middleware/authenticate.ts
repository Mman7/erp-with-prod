import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { unauthenticatedError } from "../errors/app-error.js";
import { readCookie } from "../utils/cookies.js";

export const authenticate: RequestHandler = (
  request,
  _response,
  next,
): void => {
  const token = readCookie(request, "authToken");

  if (typeof token !== "string" || token.length === 0) {
    next(unauthenticatedError());
    return;
  }

  try {
    const verifiedToken = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    });

    if (
      typeof verifiedToken !== "object" ||
      typeof verifiedToken.sub !== "string" ||
      verifiedToken.sub.length === 0
    ) {
      next(unauthenticatedError("Invalid authentication token"));
      return;
    }

    Reflect.set(request, "userId", verifiedToken.sub);
    next();
  } catch {
    next(unauthenticatedError("Invalid or expired authentication token"));
  }
};

export function getAuthenticatedUserId(request: Request): string {
  const userId: unknown = Reflect.get(request, "userId");
  if (typeof userId !== "string" || userId.length === 0) {
    throw unauthenticatedError();
  }
  return userId;
}
