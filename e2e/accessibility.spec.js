import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = 'http://localhost:5050';

test.describe('Accessibility Tests', () => {
    test('Update Animal Details form should have no accessibility violations', async ({ page }) => {
        // Open animal details page
        await page.goto(`${BASE_URL}/details.html?id=1`);

        // Switch to Admin
        await page.locator('#roleSwitch').click();

        // Open the Edit Animal Details popup
        await page.locator('#editButton').click();

        // Scan only the edit popup
        const accessibilityScanResults = await new AxeBuilder({ page })
            .include('#Popup')
            .analyze();

        // Display accessibility violations
        for (const violation of accessibilityScanResults.violations) {
            console.log('\nViolation:', violation.id);
            console.log('Impact:', violation.impact);
            console.log('Description:', violation.description);
        }

        expect(accessibilityScanResults.violations).toEqual([]);
    });
});