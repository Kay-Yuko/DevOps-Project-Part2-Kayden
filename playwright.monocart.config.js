import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',

    testMatch: '**/frontend.monocart.spec.js',

    fullyParallel: true,
    workers: 1,

    reporter: [
        ['list'],
        ['monocart-reporter', {
            name: 'SJK Animal Adoption - Monocart Coverage',
            outputFile: './reports/monocart/index.html',
            coverage: {
                outputFilter: (file) =>
                    file.sourcePath.replace(/\\/g, '/').endsWith('js/kayden-tan.js')
            }
        }]
    ],

    use: {
        trace: 'on-first-retry',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],

    webServer: {
        command: 'node index.js',
        url: 'http://localhost:5050',
        reuseExistingServer: !process.env.CI,
    },
});