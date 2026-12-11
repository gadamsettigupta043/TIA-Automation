import dotenv from 'dotenv';
import { defineConfig } from '@playwright/test';
import path from 'node:path';

const environment = process.env.APP_ENV ?? 'dev';

if (environment !== 'dev' && environment !== 'prod') {
  throw new Error(`Unsupported APP_ENV "${environment}". Use "dev" or "prod".`);
}

const { error } = dotenv.config({
  path: path.resolve(__dirname, `.env.${environment}`)
});

if (error && !process.env.CI) {
  throw error;
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 300_000,
  expect: {
    timeout: 10_000
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
  browserName: 'chromium',
  channel: 'msedge',
  headless: true,
  trace: 'on',
  screenshot: 'on',
  video: 'on'
},
  outputDir: 'test-results'
});
