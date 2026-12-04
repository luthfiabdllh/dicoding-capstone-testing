import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { ReviewsDashboardPage } from '../../pages/ReviewsDashboardPage';
import { env } from '../../support/env';

const { Given, When, Then } = createBdd(test);

Given(
  'a logged-in cashier navigates to {string}',
  async ({ cashierPage }, path: string) => {
    await cashierPage.goto(`${env.tenantBaseUrl}${path}`);
    await cashierPage.waitForLoadState('networkidle');
  },
);

When(
  'the cashier navigates to {string}',
  async ({ cashierPage }, path: string) => {
    await cashierPage.goto(`${env.tenantBaseUrl}${path}`);
    await cashierPage.waitForLoadState('networkidle');
  },
);

Then(
  'the cashier is blocked from viewing the owner dashboard',
  async ({ cashierPage }) => {
    await expect(cashierPage).not.toHaveURL(/\/dashboard$/);
  },
);

Then(
  'the cashier is blocked from viewing the reviews dashboard',
  async ({ cashierPage }) => {
    await expect(cashierPage).not.toHaveURL(/\/reviews$/);
  },
);

Given('a logged-in owner opens the reviews dashboard', async ({ ownerPage }) => {
  const reviews = new ReviewsDashboardPage(ownerPage);
  await reviews.goto();
});

Then(
  'the owner sees read-only sentiment controls without manual relabel mutation',
  async ({ ownerPage }) => {
    const reviews = new ReviewsDashboardPage(ownerPage);
    await reviews.expectOwnerReadOnly();
  },
);
