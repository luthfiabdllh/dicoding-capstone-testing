import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { credentialsForRole, env, StaffRole } from '../../support/env';

const { Given, When, Then } = createBdd(test);

Given('the staff user opens the tenant login page', async ({ loginPage }) => {
  await loginPage.goto();
});

Given(
  'the staff user opens the tenant login page with redirect {string}',
  async ({ loginPage }, redirectTarget: string) => {
    await loginPage.goto(`?redirect=${encodeURIComponent(redirectTarget)}`);
  },
);

When(
  'the staff user logs in with {string} credentials',
  async ({ loginPage }, role: string) => {
    const creds = credentialsForRole(role as StaffRole);
    await loginPage.login(creds.email, creds.password);
  },
);

When(
  'the staff user logs in with uppercase padded {string} email',
  async ({ loginPage }, role: string) => {
    const creds = credentialsForRole(role as StaffRole);
    await loginPage.login(`  ${creds.email.toUpperCase()}  `, creds.password);
  },
);

When(
  'the staff user logs in with {string} credentials by pressing Enter',
  async ({ loginPage }, role: string) => {
    const creds = credentialsForRole(role as StaffRole);
    await loginPage.loginWithEnter(creds.email, creds.password);
  },
);

When(
  'the staff user logs in with {string} email and wrong password',
  async ({ loginPage }, role: string) => {
    const creds = credentialsForRole(role as StaffRole);
    await loginPage.login(creds.email, env.invalidPassword);
  },
);

When(
  'the staff user enters invalid credentials and submits',
  async ({ loginPage }) => {
    await loginPage.login(env.invalidEmail, env.invalidPassword);
  },
);

When(
  'the staff user submits tenant login with email {string} and password {string}',
  async ({ loginPage }, email: string, password: string) => {
    await loginPage.login(email, password);
  },
);

When(
  'an unauthenticated visitor opens the tenant route {string}',
  async ({ loginPage }, routePath: string) => {
    await loginPage.gotoPath(routePath);
  },
);

When('the user reloads the current browser page', async ({ page }) => {
  await page.reload({ waitUntil: 'domcontentloaded' });
});

When('the staff user clicks logout', async ({ loginPage }) => {
  await loginPage.logout();
});

Then(
  'the staff user is redirected to the {string} workspace',
  async ({ page }, expectedUrl: string) => {
    await expect(page).toHaveURL(new RegExp(expectedUrl), {
      timeout: env.defaultTimeout,
    });
  },
);

Then(
  'the staff user remains on the tenant host at {string}',
  async ({ page }, expectedPath: string) => {
    const tenantHost = new URL(env.tenantBaseUrl).host;
    await expect(page).toHaveURL(
      new RegExp(`^https?://${tenantHost.replace('.', '\\.')}${expectedPath}`),
      { timeout: env.defaultTimeout },
    );
  },
);

Then('the staff user sees a login error alert', async ({ loginPage }) => {
  await loginPage.expectErrorVisible();
});

Then(
  'the staff user sees the validation message {string}',
  async ({ loginPage }, message: string) => {
    await loginPage.expectFieldError(message);
  },
);

Then(
  'the visitor is redirected to the tenant login page',
  async ({ loginPage }) => {
    await loginPage.expectOnLoginPage();
  },
);
