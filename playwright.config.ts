import { defineConfig, devices } from "@playwright/test";

// A port of its own, so these tests never use a server you already have open.
const port = 3100;

// Goes through the built site in a real browser. Run "pnpm build" first.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Stops a leftover "test.only" from skipping every other test in CI.
  forbidOnly: Boolean(process.env.CI),
  // A test that only sometimes passes should be fixed, not run again.
  retries: 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${port}`,
    locale: "en-GB",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 } } },
    { name: "laptop", use: { viewport: { width: 1280, height: 820 } } },
  ],
  webServer: {
    command: `pnpm start --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    // Always demo mode, even if you have Yapily keys in .env.local.
    env: {
      YAPILY_APPLICATION_ID: "",
      YAPILY_APPLICATION_SECRET: "",
      // Never your own database. Without a test database, payments stay in memory.
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
    },
  },
});
