import { defineConfig, devices } from "@playwright/test";

const port = 4173;

// Runs against the prerendered production build (build/client), never the dev
// server. `npm run test:e2e` builds first; `npm run preview` serves the result.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Flaky tests are fixed or quarantined with an issue, never retried.
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run preview",
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
