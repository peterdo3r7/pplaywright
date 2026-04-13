/**
 * Test data factories for D365 entities.
 * Use these to generate consistent, unique test data.
 */

const timestamp = () => Date.now();

export const AccountData = {
    newAccount: (suffix?: string) => ({
        name: `Test Account ${suffix ?? timestamp()}`,
        phone: '555-0100',
        email: 'test@example.com',
        city: 'New York',
    }),
};

export const ContactData = {
    newContact: (suffix?: string) => ({
        firstName: 'Test',
        lastName: `Contact ${suffix ?? timestamp()}`,
        email: `contact${suffix ?? timestamp()}@example.com`,
        phone: '555-0200',
    }),
};
