import { test as testBase, expect } from '@playwright/test';
import { addCoverageReport } from 'monocart-reporter';

const test = testBase.extend({
    monocartCoverage: [async ({ page }, use) => {

        const isChromium = test.info().project.name === 'chromium';

        if (isChromium) {
            await page.coverage.startJSCoverage({
                resetOnNavigation: false
            });
        }

        await use();

        if (isChromium) {
            const coverage = await page.coverage.stopJSCoverage();
            await addCoverageReport(coverage, test.info());
        }

    }, {
        scope: 'test',
        auto: true
    }]
});

export { test, expect };