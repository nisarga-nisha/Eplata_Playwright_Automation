// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  timeout: 4 * 60 * 1000, // 4 minutes (matches your test timeout)

  expect: {
    timeout: 5000,
  },

  reporter: 'html',

  use: {
    browserName: 'chromium',
    headless: false,
    screenshot: 'on',
    video: 'retain-on-failure',
    ignoreHttpsErrors: true,
    permissions: ['geolocation'],
    trace: 'on',
  },
});