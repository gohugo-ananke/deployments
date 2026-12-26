import { defineConfig, devices } from '@playwright/test';
import { baseURL } from './tests/support/hugo.ts';

const isCI = Boolean(process.env['CI']);

/** Browser tests. `npm run test:browser` builds the site first. */
export default defineConfig({
  testDir: './tests/browser',
  outputDir: './tests/.output/playwright',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: 'list',
  use: { baseURL, trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tests/support/serve.ts',
    url: baseURL,
    reuseExistingServer: false,
  },
});
