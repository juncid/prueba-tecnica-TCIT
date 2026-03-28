import { defineConfig, devices } from '@playwright/test';

/**
 * Config for running E2E tests against the full Docker Compose stack.
 * Requires: docker-compose up --build (frontend on :8080, backend on :5000)
 * No webServer — the app is already served by nginx inside Docker.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8080',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
