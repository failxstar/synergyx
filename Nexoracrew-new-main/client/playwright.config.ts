import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const chromeExe = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const edgeExe = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const browserExecutable = fs.existsSync(chromeExe)
  ? chromeExe
  : fs.existsSync(edgeExe)
    ? edgeExe
    : undefined;

const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:4299';

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'list',
  workers: 1,
  timeout: 45000,
  retries: 0,
  use: {
    baseURL,
    headless: true,
    launchOptions: {
      ...(browserExecutable ? { executablePath: browserExecutable } : {}),
      args: ['--no-sandbox', '--disable-gpu', '--proxy-bypass-list=<-loopback>'],
    },
    trace: 'retain-on-failure',
  },
});
