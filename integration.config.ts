import { defineConfig } from '@playwright/test';
import base from './playwright.config';

const baseURL = 'http://127.0.0.1:4190';
export default defineConfig({
  ...base,
  testMatch: '**/backend.integration.ts',
  outputDir: 'test-results/backend',
  use: { ...base.use, baseURL },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4190 --strictPort',
    url: baseURL,
    env: { VITE_MOCK_API: 'false', VITE_API_BASE_URL: '/integration/v1' },
  },
});
