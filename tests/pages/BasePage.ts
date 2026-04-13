import { Page, Locator } from '@playwright/test';

/**
 * BasePage — shared utilities for all page objects.
 * Every page object should extend this class.
 */
export class BasePage {
    constructor(protected page: Page) { }

    // ── Navigation ─────────────────────────────────────────────────────────────

    async navigate(path: string) {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
        await this.waitForD365Ready();
    }

    /**
     * Wait for D365 to finish loading (spinner gone + network quiet).
     */
    async waitForD365Ready() {
        // Wait for the D365 loading indicator to disappear
        try {
            await this.page.waitForSelector('.ms-Spinner', {
                state: 'hidden',
                timeout: 30_000,
            });
        } catch {
            // Spinner may not appear for every load — that's ok
        }
        await this.page.waitForLoadState('networkidle');
    }

    // ── D365-specific field helpers ────────────────────────────────────────────

    /**
     * Get a D365 field by its logical name (data-id attribute).
     * Example: getField('name') → [data-id="name"]
     */
    getField(logicalName: string): Locator {
        return this.page.locator(`[data-id="${logicalName}"]`);
    }

    /**
     * Fill a D365 text field by logical name.
     */
    async fillField(logicalName: string, value: string) {
        const field = this.getField(logicalName);
        await field.click();
        await field.fill(value);
    }

    /**
     * Read the current value of a D365 field.
     */
    async getFieldValue(logicalName: string): Promise<string> {
        const field = this.getField(logicalName);
        return field.inputValue();
    }

    /**
     * Select an option from a D365 lookup/dropdown field.
     */
    async selectLookup(logicalName: string, searchText: string) {
        const field = this.getField(logicalName);
        await field.click();
        await field.fill(searchText);
        // Wait for suggestions to appear
        const suggestion = this.page.locator(`[data-value="${searchText}"]`).first();
        await suggestion.waitFor({ timeout: 10_000 });
        await suggestion.click();
    }

    // ── Form commands ──────────────────────────────────────────────────────────

    /**
     * Click the Save button on a D365 form.
     */
    async save() {
        await this.page.locator('[data-id="edit-form-save-btn"]').click();
        await this.waitForD365Ready();
    }

    /**
     * Click the "New" button in a D365 list view.
     */
    async clickNew() {
        await this.page.locator('[data-id="new_command"]').click();
        await this.waitForD365Ready();
    }

    /**
     * Get a command bar button by its label.
     */
    getCommandButton(label: string): Locator {
        return this.page.locator(`[aria-label="${label}"]`).first();
    }

    // ── Notifications ──────────────────────────────────────────────────────────

    /**
     * Get the D365 success/error notification bar text.
     */
    async getNotificationText(): Promise<string> {
        const notification = this.page.locator('[data-id="notificationWrapper"]');
        await notification.waitFor({ timeout: 10_000 });
        return notification.innerText();
    }

    // ── Grid helpers ───────────────────────────────────────────────────────────

    /**
     * Get all rows in the main D365 grid.
     */
    getGridRows(): Locator {
        return this.page.locator('[data-id="grid-container"] [role="row"]');
    }

    /**
     * Search within a D365 list view using the search box.
     */
    async searchList(query: string) {
        const searchBox = this.page.locator('[data-id="quickFind"]');
        await searchBox.fill(query);
        await this.page.keyboard.press('Enter');
        await this.waitForD365Ready();
    }

    // ── Utilities ──────────────────────────────────────────────────────────────

    /**
     * Take a named screenshot (saved to test-results/).
     */
    async screenshot(name: string) {
        await this.page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
    }
}
