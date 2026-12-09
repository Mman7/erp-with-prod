import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockOrderService } from "./mock-order.service";

const storageKey = "sudu-ai-production-orders";

describe("mock order service", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("discards invalid saved JSON and returns seed orders", async () => {
    globalThis.localStorage.setItem(storageKey, "{invalid json");
    const warning = vi
      .spyOn(console, "warn")
      .mockImplementation(() => undefined);

    const orders = await mockOrderService.list();

    expect(orders).toHaveLength(6);
    expect(globalThis.localStorage.getItem(storageKey)).toBeNull();
    expect(warning).toHaveBeenCalledOnce();
  });
});
