import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    forbidOnly: false,
    retries: 0,
    workers: undefined, // domyślnie 50% CPU lokalnie

    reporter: [
        ['html', { outputFolder: 'playwright-report', open: 'on-failure' }],
        ['list'],
    ],

    use: {
        baseURL: 'http://localhost:4200',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'off',
        locale: 'pl-PL',
        timezoneId: 'Europe/Warsaw',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
        },
        {
            name: 'mobile-android',
            use: { ...devices['Pixel 5'] },
        },
        {
            name: 'mobile-ios',
            use: { ...devices['iPhone 12'] },
        },
    ],
    webServer: {
        command: 'ng serve --configuration=development',
        url: 'http://localhost:4200',
        reuseExistingServer: true,
        timeout: 180_000, // ng serve potrafi być wolny przy pierwszym buildzie
        stdout: 'pipe',
        stderr: 'pipe',
    },
});