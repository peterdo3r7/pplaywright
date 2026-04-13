import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import dotenv from 'dotenv';

// Load .env file
dotenv.config();

const BASE_URL = process.env.D365_BASE_URL || 'https://yourorg.crm.dynamics.com';

export default defineConfig({
    // Directory where test files live
    testDir: './tests',

    // Run tests in files in parallel
    fullyParallel: false, // D365 tests are often order-dependent; set true if your tests are independent

    // Fail the build on CI if you accidentally left test.only in source
    forbidOnly: !!process.env.CI,

    // Retry on CI only
    retries: process.env.CI ? 2 : 0,

    // Reporter to use
    reporter: [
        ['list'],
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ],

    // Global timeout for each test
    timeout: 90_000,

    use: {
        // Base URL for all tests
        baseURL: BASE_URL,

        // Reuse auth state saved by global-setup
        storageState: 'auth/auth.json',

        // Collect traces on first retry to diagnose failures
        trace: 'on-first-retry',

        // Take screenshot on test failure
        screenshot: 'only-on-failure',

        // Video on first retry
        video: 'on-first-retry',

        // D365 is slow — generous timeouts
        actionTimeout: 30_000,
        navigationTimeout: 60_000,
    },

    // Global setup to log in once before all tests
    globalSetup: path.resolve(__dirname, 'tests/global-setup.ts'),

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        // Uncomment to test additional browsers
        // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        // { name: 'webkit',  use: { ...devices['Desktop Safari'] } },
    ],

    // Output folder for test artifacts
    outputDir: 'test-results/',
});
