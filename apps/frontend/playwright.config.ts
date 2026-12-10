import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  outputDir: "test-results",
  use: {
    baseURL: "http://localhost:5173",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "mobile-small",
      use: { ...devices["iPhone SE"], browserName: "chromium" },
    },
    {
      name: "mobile",
      use: { ...devices["iPhone 14"], browserName: "chromium" },
    },
    {
      name: "tablet",
      use: { ...devices["iPad (gen 7)"], browserName: "chromium" },
    },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], browserName: "chromium" },
    },
  ],
  webServer: [
    {
      command:
        "pnpm --filter @sudu-ai/backend exec cross-env NODE_ENV=test DATABASE_URL=postgresql://postgres:postgres@localhost:5432/sudu_ai_test?schema=public JWT_SECRET=test-secret-that-is-at-least-32-characters FRONTEND_URL=http://localhost:5173 pnpm db:migrate:deploy && pnpm --filter @sudu-ai/backend exec cross-env NODE_ENV=test DATABASE_URL=postgresql://postgres:postgres@localhost:5432/sudu_ai_test?schema=public JWT_SECRET=test-secret-that-is-at-least-32-characters FRONTEND_URL=http://localhost:5173 pnpm dev",
      url: "http://localhost:3300/api/health",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: "pnpm dev --host 127.0.0.1 --port 5173",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
