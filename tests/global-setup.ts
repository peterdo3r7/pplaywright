import { chromium, FullConfig } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Global setup: runs ONCE before all tests.
 * Logs into D365 and saves the auth state (cookies + storage)
 * so individual tests don't need to log in every time.
 */
async function globalSetup(config: FullConfig) {
    const { baseURL } = config.projects[0].use;
    const username = process.env.D365_USERNAME!;
    const password = process.env.D365_PASSWORD!;

    if (!username || !password) {
        throw new Error(
            'D365_USERNAME and D365_PASSWORD must be set in your .env file'
        );
    }

    // Ensure auth directory exists
    const authDir = path.resolve(__dirname, '../auth');
    if (!fs.existsSync(authDir)) {
        fs.mkdirSync(authDir, { recursive: true });
    }

    const browser = await chromium.launch();
    const page = await browser.newPage();

    console.log(`\n🔐 Logging into D365: ${baseURL}`);

    // Navigate to D365 — Microsoft will redirect to Azure AD login
    await page.goto(baseURL!, { waitUntil: 'domcontentloaded' });

    // ── Microsoft Login Flow ──────────────────────────────────────────────────
    // Fill in username
    await page.waitForSelector('input[type="email"]', { timeout: 30_000 });
    await page.fill('input[type="email"]', username);
    await page.click('input[type="submit"]'); // "Next"

    // Fill in password
    await page.waitForSelector('input[type="password"]', { timeout: 15_000 });
    await page.fill('input[type="password"]', password);
    await page.click('input[type="submit"]'); // "Sign in"

    // "Stay signed in?" prompt — click "Yes"
    try {
        await page.waitForSelector('#idSIButton9', { timeout: 10_000 });
        await page.click('#idSIButton9');
    } catch {
        // Prompt may not appear — that's fine
    }

    // Wait for D365 to fully load after login
    await page.waitForURL(/crm\.dynamics\.com/, { timeout: 60_000 });
    await page.waitForLoadState('networkidle');

    console.log('✅ Login successful — saving auth state');

    // Save auth state for reuse in tests
    await page.context().storageState({
        path: path.join(authDir, 'auth.json'),
    });

    await browser.close();
}

export default globalSetup;
