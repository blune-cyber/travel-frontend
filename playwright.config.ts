import { defineConfig } from '@playwright/test';
const baseURL = 'http://127.0.0.1:4185';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.ts',
  workers: 2,
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL,
    viewport: { width: 1363, height: 936 },
    locale: 'en-US',
    timezoneId: 'UTC',
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--font-render-hinting=none'],
    },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4185 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
});
