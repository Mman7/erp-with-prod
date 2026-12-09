import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Prisma } from "../../generated/prisma/client.js";
import { env } from "../../config/env.js";
import {
  conflictError,
  unauthenticatedError,
} from "../../shared/errors/app-error.js";
import { authRepository } from "./auth.repository.js";
import type { AuthResult, SafeUser } from "./auth.types.js";
import type { LoginInput, RegisterInput } from "./auth.validation.js";

function toSafeUser(user: {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}): SafeUser {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function createToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: userId,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    expiresIn: env.JWT_EXPIRES_MINUTES * 60,
  });
}

function isUniqueConstraintViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw conflictError("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    let user;
    try {
      user = await authRepository.create(input.email, passwordHash);
    } catch (error) {
      if (isUniqueConstraintViolation(error)) {
        throw conflictError("An account with this email already exists");
      }
      throw error;
    }

    return {
      user: toSafeUser(user),
      token: createToken(user.id),
    };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await authRepository.findByEmail(input.email);
    const passwordMatches = user
      ? await bcrypt.compare(input.password, user.password)
      : false;

    if (!user || !passwordMatches) {
      throw unauthenticatedError("Invalid email or password");
    }

    return {
      user: toSafeUser(user),
      token: createToken(user.id),
    };
  },

  async getCurrentUser(userId: string): Promise<SafeUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw unauthenticatedError("Authenticated user no longer exists");
    }
    return toSafeUser(user);
  },
};
