import { test, expect } from '../fixtures/d365Fixtures';
import { AccountData } from '../data/testData';

/**
 * Account Creation Tests
 * Tests the full create-account flow in Dynamics 365.
 */
test.describe('Create Account', () => {
    test('should create a new Account with all basic fields', async ({ nav, basePage, page }) => {
        const account = AccountData.newAccount();

        // ── Step 1: Open Accounts list view ─────────────────────────────────────
        await page.goto('/');
        await nav.waitForD365Ready();
        await nav.navigateTo('Accounts');

        // ── Step 2: Open the New Account form ───────────────────────────────────
        await basePage.clickNew();
        await basePage.waitForD365Ready();

        // ── Step 3: Fill in fields ───────────────────────────────────────────────
        // Account Name (required)
        await basePage.fillField('name', account.name);

        // Phone
        await basePage.fillField('telephone1', account.phone);

        // Website
        await basePage.fillField('websiteurl', 'https://example.com');

        // City (inside the address section)
        await basePage.fillField('address1_city', account.city);

        // ── Step 4: Save ─────────────────────────────────────────────────────────
        await basePage.save();

        // ── Step 5: Verify record was saved ──────────────────────────────────────
        // The form title should update to the account name after save
        const formTitle = page.locator('[data-id="header_title"]').or(
            page.locator('[data-id="form-header-title"]')
        ).first();

        await expect(formTitle).toContainText(account.name, { timeout: 20_000 });

        // The URL should now contain the record GUID (meaning it was persisted)
        await expect(page).toHaveURL(/id=/, { timeout: 10_000 });

        console.log(`✅ Created Account: ${account.name}`);
    });

    test('should show a validation error when Account Name is empty', async ({ nav, basePage, page }) => {
        await page.goto('/');
        await nav.waitForD365Ready();
        await nav.navigateTo('Accounts');

        await basePage.clickNew();
        await basePage.waitForD365Ready();

        // Attempt to save without filling in the required Name field
        await basePage.save();

        // D365 should show a notification or inline error about the required field
        const errorNotification = page
            .locator('[data-id="notificationWrapper"]')
            .or(page.locator('[aria-label="Error"]'))
            .or(page.locator('.ms-MessageBar--error'))
            .first();

        await expect(errorNotification).toBeVisible({ timeout: 10_000 });
    });

    test('should be findable in the list after creation', async ({ nav, basePage, page }) => {
        const account = AccountData.newAccount('search-test');

        // Create the account
        await page.goto('/');
        await nav.waitForD365Ready();
        await nav.navigateTo('Accounts');
        await basePage.clickNew();
        await basePage.waitForD365Ready();
        await basePage.fillField('name', account.name);
        await basePage.save();

        // Navigate back to Accounts list
        await nav.navigateTo('Accounts');

        // Search for the newly created account
        await basePage.searchList(account.name);

        // At least one row should match
        const rows = basePage.getGridRows();
        await expect(rows.first()).toBeVisible({ timeout: 15_000 });

        // The row text should contain the account name
        await expect(rows.first()).toContainText(account.name);

        console.log(`✅ Found Account in list: ${account.name}`);
    });
});
