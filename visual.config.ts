import { defineConfig } from '@playwright/test';
import base from './playwright.config';
export default defineConfig({
  ...base,
  testMatch: '**/gallery.visual.ts',
  timeout: 240000,
  workers: 1,
});
