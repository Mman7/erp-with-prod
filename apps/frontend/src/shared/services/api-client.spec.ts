import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ApiError, unwrapData } from "./api-client";

const userSchema = z.object({ id: z.string() });

describe("API response parsing", () => {
  it("returns data after validating the envelope and payload", () => {
    const user = unwrapData(
      { data: { success: true, data: { id: "user-1" } } },
      userSchema,
    );

    expect(user).toEqual({ id: "user-1" });
  });

  it("rejects payloads that do not match the expected schema", () => {
    expect(() =>
      unwrapData(
        { data: { success: true, data: { id: 123 } } },
        userSchema,
      ),
    ).toThrowError(
      new ApiError(
        "The API returned data in an unexpected format.",
        "INVALID_RESPONSE",
      ),
    );
  });
});
