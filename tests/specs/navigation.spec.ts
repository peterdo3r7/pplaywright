import { test, expect } from '../fixtures/d365Fixtures';

/**
 * Example: Navigation smoke tests.
 * These verify D365 loads and the user can navigate to core areas.
 * Replace sitemap names with the ones in your actual D365 app.
 */
test.describe('D365 Navigation', () => {
    test('should load the D365 home page', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // The D365 shell should be present
        await expect(page).toHaveURL(/crm\.dynamics\.com/);
    });

    test('should navigate to Accounts via sitemap', async ({ nav, page }) => {
        await page.goto('/');
        await nav.waitForD365Ready();

        // Navigate to Accounts in the sitemap
        await nav.navigateTo('Accounts');

        // Check the grid is visible
        await expect(page.locator('[data-id="grid-container"]')).toBeVisible();
    });

    test('should navigate to Contacts via sitemap', async ({ nav, page }) => {
        await page.goto('/');
        await nav.waitForD365Ready();

        await nav.navigateTo('Contacts');
        await expect(page.locator('[data-id="grid-container"]')).toBeVisible();
    });
});
