import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  // More browsers than this at once caused timeouts on this machine.
  workers: 2,
  use: { baseURL: 'http://localhost:3100' },
  webServer: { command: 'npm run start -- -p 3100', url: 'http://localhost:3100', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'mobile', use: devices['Pixel 7'] },
    { name: 'small-phone', use: { ...devices['Pixel 7'], viewport: { width: 320, height: 640 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
  ],
})
