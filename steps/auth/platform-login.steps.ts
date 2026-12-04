import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import { PlatformAdminPage } from '../../pages/PlatformAdminPage';
import { env } from '../../support/env';

const { Given, When, Then } = createBdd(test);

Given(
  'an anonymous visitor opens the platform admin console',
  async ({ page }) => {
    const platform = new PlatformAdminPage(page);
    await platform.gotoLogin();
    await platform.expectLoginFormVisible();
  },
);

When(
  'an anonymous visitor opens the platform route {string}',
  async ({ page }, platformPath: string) => {
    await page.goto(`${env.platformBaseUrl}${platformPath}`, {
      waitUntil: 'domcontentloaded',
    });
  },
);

When(
  'the visitor submits valid platform admin credentials',
  async ({ page }) => {
    const platform = new PlatformAdminPage(page);
    await platform.submitLoginForm(
      env.platformAdminEmail,
      env.platformAdminPassword,
    );
  },
);

When(
  'the visitor submits invalid platform admin credentials',
  async ({ page }) => {
    const platform = new PlatformAdminPage(page);
    await platform.submitLoginForm(env.platformAdminEmail, env.invalidPassword);
  },
);

When(
  'the visitor submits platform login with email {string} and password {string}',
  async ({ page }, email: string, password: string) => {
    const platform = new PlatformAdminPage(page);
    await platform.submitLoginForm(email, password);
  },
);

When('the platform admin clicks logout', async ({ page }) => {
  const platform = new PlatformAdminPage(page);
  await platform.logout();
});

Then(
  'the platform admin console navigation is visible',
  async ({ page }) => {
    const platform = new PlatformAdminPage(page);
    await platform.expectLoggedIn();
  },
);

Then(
  'the platform admin login error alert is visible',
  async ({ page }) => {
    const platform = new PlatformAdminPage(page);
    await platform.expectLoginErrorVisible();
  },
);

Then(
  'the platform login shows validation message {string}',
  async ({ page }, message: string) => {
    const platform = new PlatformAdminPage(page);
    await platform.expectFieldError(message);
  },
);

Then('the platform admin login form is visible', async ({ page }) => {
  const platform = new PlatformAdminPage(page);
  await platform.expectLoginFormVisible();
});
