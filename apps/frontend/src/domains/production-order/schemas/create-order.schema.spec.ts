import { describe, expect, it } from "vitest";
import { createOrderSchema } from "./create-order.schema";

describe("create order schema", () => {
  it("accepts an ISO due date", () => {
    const result = createOrderSchema.safeParse({
      productName: "Industrial Pump",
      quantity: 120,
      dueDate: "2028-02-29",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid calendar date", () => {
    const result = createOrderSchema.safeParse({
      productName: "Industrial Pump",
      quantity: 120,
      dueDate: "2026-02-30",
    });

    expect(result.success).toBe(false);
  });
});
