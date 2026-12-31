import { defineConfig } from "@playwright/test";
const baseURL = "http://localhost:3100";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  expect: { timeout: 10000 },
  // Exercise the production build without changing the local preview's SQLite data.
  webServer: {
    command: "npm run start -- -p 3100",
    url: baseURL,
    reuseExistingServer: false,
    // No translation key: tests never call the paid service.
    env: { BIDAYATE_DEMO_DB: `.next/cache/e2e-${process.pid}.sqlite`, DEEPL_API_KEY: "" },
  },
  use: {
    baseURL,
    viewport: { width: 1440, height: 960 },
    screenshot: "only-on-failure",
    ...(process.env.SYSTEM_CHROME ? { channel: "chrome" } : {}),
  },
});
