import { describe, expect, it } from "vitest";
import {
  formatOrderDate,
  getNextStatus,
  getNextStatusAction,
} from "./order.utils";
import { ORDER_STATUS } from "../types/order.types";

describe("order utilities", () => {
  it("formats ISO calendar dates consistently", () => {
    expect(formatOrderDate("2026-12-20")).toBe("20 Dec 2026");
  });

  it("returns only valid forward status transitions", () => {
    expect(getNextStatus(ORDER_STATUS.PENDING)).toBe(ORDER_STATUS.IN_PROGRESS);
    expect(getNextStatus(ORDER_STATUS.IN_PROGRESS)).toBe(
      ORDER_STATUS.COMPLETED,
    );
    expect(getNextStatus(ORDER_STATUS.COMPLETED)).toBeNull();
  });

  it("renders an action only for actionable statuses", () => {
    expect(getNextStatusAction(ORDER_STATUS.PENDING)).toBe("Start order");
    expect(getNextStatusAction(ORDER_STATUS.IN_PROGRESS)).toBe(
      "Mark completed",
    );
    expect(getNextStatusAction(ORDER_STATUS.COMPLETED)).toBeNull();
  });
});
