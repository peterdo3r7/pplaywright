# Dynamics 365 Playwright Test Framework

A structured Playwright testing framework for Dynamics 365, using TypeScript and the Page Object Model pattern.

## Project Structure

```
Dynamics/
├── playwright.config.ts          # Playwright configuration
├── package.json
├── tsconfig.json
├── .env.example                  # Copy to .env and fill in your credentials
├── auth/                         # Auto-generated auth state (gitignored)
└── tests/
    ├── global-setup.ts           # One-time login before all tests
    ├── fixtures/
    │   └── d365Fixtures.ts       # Custom test fixtures (inject page objects)
    ├── pages/
    │   ├── BasePage.ts           # Core D365 helpers (fields, save, grid, etc.)
    │   └── NavigationPage.ts     # App switcher + sitemap navigation
    ├── data/
    │   └── testData.ts           # Test data factories
    └── specs/
        ├── navigation.spec.ts    # Smoke tests — D365 loads + navigation
        └── accounts.spec.ts      # Example Account CRUD tests
```

## Setup

### 1. Install dependencies
```bash
npm install
npx playwright install chromium
```

### 2. Configure credentials
```bash
cp .env.example .env
# Edit .env with your D365 URL and credentials
```

### 3. Run tests
```bash
npm test                  # Run all tests headlessly
npm run test:headed       # Run with browser visible
npm run test:debug        # Step through with Playwright Inspector
npm run test:ui           # Interactive Playwright UI mode
npm run report            # Open HTML test report
```

## Adding New Tests

### Add a new Page Object
Create a file in `tests/pages/` extending `BasePage`:
```ts
import { BasePage } from './BasePage';

export class ContactsPage extends BasePage {
  async createContact(firstName: string, lastName: string) {
    await this.clickNew();
    await this.fillField('firstname', firstName);
    await this.fillField('lastname', lastName);
    await this.save();
  }
}
```

### Register it as a fixture
In `tests/fixtures/d365Fixtures.ts`, add your new page to the fixture type and `test.extend`.

### Write a spec
Create a file in `tests/specs/` and import `{ test, expect }` from `../fixtures/d365Fixtures`.

## Tips for Dynamics 365 Testing

- **Field selectors**: Use `data-id` attributes (logical field names), e.g. `[data-id="name"]`
- **Timeouts**: D365 is slow — the config sets `actionTimeout: 30s`, `navigationTimeout: 60s`
- **Auth**: Login happens once via `global-setup.ts` and is reused across all tests
- **MFA**: If your org requires MFA, use a service account with MFA disabled, or configure Conditional Access exclusions for the test account
