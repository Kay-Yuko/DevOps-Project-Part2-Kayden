import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = 'http://localhost:5050';

test.describe('Accessibility Tests', () => {
    test('Update Animal Details form should have no accessibility violations', async ({ page }) => {
        // Open animal details page
        await page.goto(`${BASE_URL}/details.html?id=ef4bd853-9876-4ba7-986d-b5ef31a5e99e`);

        // Switch to Admin
        await page.locator('#roleSwitch').click();

        // Open the Edit Animal Details popup
        await page.locator('#editButton').click();

        // Scan only the edit popup
        const accessibilityScanResults = await new AxeBuilder({ page })
            .include('#Popup')
            .analyze();

        // Display accessibility violations
        console.log('\n========== ACCESSIBILITY REPORT ==========');

        console.log('Total violations:', accessibilityScanResults.violations.length);

        for (const violation of accessibilityScanResults.violations) {
            console.log('\nRule:', violation.id);
            console.log('Impact:', violation.impact);
            console.log('Description:', violation.description);
            console.log('Affected elements:');

            for (const node of violation.nodes) {
                console.log('-', node.target.join(', '));
            }
        }

        console.log('==========================================\n');

        expect(accessibilityScanResults.violations).toEqual([]);
    });
});