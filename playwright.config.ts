import { defineConfig, devices } from '@playwright/test';

const PORT = 4300;

/** Browser smoke tests against the built app. `npm run test:e2e` builds it first. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node server/index.js --port ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    // Set here so that a local .env can't change what is tested.
    env: {
      NODE_ENV: 'production',
      ENABLE_CLOUD_SAVE: 'false',
      GEMINI_API_KEY: '',
      VITE_FIREBASE_API_KEY: '',
      FIREBASE_API_KEY: '',
    },
  },
});
