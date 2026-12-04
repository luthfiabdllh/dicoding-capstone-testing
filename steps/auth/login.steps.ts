import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { credentialsForRole, env, StaffRole } from '../../support/env';

const { Given, When, Then } = createBdd(test);

Given('the staff user opens the tenant login page', async ({ loginPage }) => {
  await loginPage.goto();
});

When(
  'the staff user logs in with {string} credentials',
  async ({ loginPage }, role: string) => {
    const creds = credentialsForRole(role as StaffRole);
    await loginPage.login(creds.email, creds.password);
  },
);

When(
  'the staff user enters invalid credentials and submits',
  async ({ loginPage }) => {
    await loginPage.login(env.invalidEmail, env.invalidPassword);
  },
);

When('the staff user submits the empty login form', async ({ loginPage }) => {
  await loginPage.clickLogin();
});

Then(
  'the staff user is redirected to the {string} workspace',
  async ({ page }, expectedUrl: string) => {
    await expect(page).toHaveURL(new RegExp(expectedUrl), {
      timeout: env.defaultTimeout,
    });
  },
);

Then('the staff user sees a login error alert', async ({ loginPage }) => {
  await loginPage.expectErrorVisible();
});

Then(
  'the staff user sees required field validation messages',
  async ({ loginPage }) => {
    await loginPage.expectValidationErrors();
  },
);
