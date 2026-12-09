import type { CookieOptions, Request } from "express";
import { env } from "../../config/env.js";

export const authCookieName = "authToken";
export const csrfCookieName = "csrfToken";

export function readCookie(request: Request, name: string): string | undefined {
  const cookies: unknown = request.cookies;
  if (typeof cookies !== "object" || cookies === null) return undefined;

  const cookieValue: unknown = Reflect.get(cookies, name);
  return typeof cookieValue === "string" ? cookieValue : undefined;
}

export function authCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
    maxAge: env.JWT_EXPIRES_MINUTES * 60 * 1000,
  };
}

export function csrfCookieOptions(): CookieOptions {
  return {
    httpOnly: false,
    secure: env.NODE_ENV === "production",
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
    maxAge: env.JWT_EXPIRES_MINUTES * 60 * 1000,
  };
}
