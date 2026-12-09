import { expect, test } from "@playwright/test";

test("production orders page is usable without viewport overflow", async ({
  page,
}, testInfo) => {
  const runtimeErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });
  page.on("pageerror", (error) => runtimeErrors.push(error.message));

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Production Orders", exact: true }),
  ).toBeVisible();

  const documentOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(documentOverflow).toBeLessThanOrEqual(1);

  await page.screenshot({
    path: testInfo.outputPath("production-orders-full-page.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: "Create order" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();

  const viewport = page.viewportSize();
  if (viewport) {
    const dialogBox = await dialog.boundingBox();
    expect(dialogBox).not.toBeNull();
    if (dialogBox) {
      expect(dialogBox.x).toBeGreaterThanOrEqual(-1);
      expect(dialogBox.y).toBeGreaterThanOrEqual(-1);
      expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(
        viewport.width + 1,
      );
      expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(
        viewport.height + 1,
      );
    }
  }

  await page.screenshot({
    path: testInfo.outputPath("create-order-dialog.png"),
  });

  expect(runtimeErrors).toEqual([]);
});
