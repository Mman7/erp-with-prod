import type { RequestHandler } from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import { forbiddenError } from "../errors/app-error.js";
import {
  csrfCookieName,
  csrfCookieOptions,
  readCookie,
} from "../utils/cookies.js";

export const issueCsrfToken: RequestHandler = (request, response): void => {
  const existing = readCookie(request, csrfCookieName);
  const token =
    typeof existing === "string" && existing.length >= 32
      ? existing
      : randomBytes(32).toString("hex");

  response.cookie(csrfCookieName, token, csrfCookieOptions());
  response.json({ success: true, data: { csrfToken: token } });
};

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export const csrfProtection: RequestHandler = (
  request,
  _response,
  next,
): void => {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    next();
    return;
  }

  const origin = request.headers.origin;
  if (typeof origin === "string" && origin !== env.FRONTEND_URL) {
    next(forbiddenError("Request origin is not allowed"));
    return;
  }

  const cookieToken = readCookie(request, csrfCookieName);
  const headerToken = request.headers["x-csrf-token"];
  const headerValue = Array.isArray(headerToken) ? headerToken[0] : headerToken;

  if (
    typeof cookieToken !== "string" ||
    typeof headerValue !== "string" ||
    !safeEqual(cookieToken, headerValue)
  ) {
    next(forbiddenError("Invalid CSRF token"));
    return;
  }

  next();
};
