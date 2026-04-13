import { test as base } from '@playwright/test';
import { NavigationPage } from '../pages/NavigationPage';
import { BasePage } from '../pages/BasePage';

/**
 * Extend Playwright's base test with D365-specific fixtures.
 * Import `test` and `expect` from this file instead of '@playwright/test'.
 */
type D365Fixtures = {
    basePage: BasePage;
    nav: NavigationPage;
};

export const test = base.extend<D365Fixtures>({
    basePage: async ({ page }, use) => {
        await use(new BasePage(page));
    },

    nav: async ({ page }, use) => {
        await use(new NavigationPage(page));
    },
});

export { expect } from '@playwright/test';
