import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * NavigationPage — helpers for D365 top-level navigation.
 * Use this to switch between apps and sitemap areas.
 */
export class NavigationPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    /**
     * Open the app switcher and navigate to a named D365 app.
     * Example: openApp('Sales Hub')
     */
    async openApp(appName: string) {
        // Click the "waffle" / app switcher icon
        const waffle = this.page
            .locator('[data-id="nav-bar-app-name-text"]')
            .or(this.page.locator('.o365cs-nav-brandIcon'))
            .first();
        await waffle.click();

        const appTile = this.page.locator(`[title="${appName}"]`).first();
        await appTile.waitFor({ timeout: 15_000 });
        await appTile.click();
        await this.waitForD365Ready();
    }

    /**
     * Navigate using the D365 sitemap (left sidebar).
     * Example: navigateTo('Accounts')
     */
    async navigateTo(entityName: string) {
        const sitemapItem = this.page
            .locator(`[data-id*="sitemap"] [title="${entityName}"]`)
            .first();
        await sitemapItem.click();
        await this.waitForD365Ready();
    }

    /**
     * Get the currently displayed page/area title.
     */
    async getPageTitle(): Promise<string> {
        return this.page.locator('[data-id="form-header-title"]').innerText();
    }
}
