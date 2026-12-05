import * as fs from 'fs';
import * as path from 'path';
import { test as base } from 'playwright-bdd';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PlatformAdminPage } from '../pages/PlatformAdminPage';
import { ApiHelper } from '../support/api.helper';
import { credentialsForRole, env, StaffRole } from '../support/env';

const AUTH_DIR = path.resolve(__dirname, '../.auth');
const readyRoles = new Set<string>();

export interface ScenarioState {
  tableToken?: string;
  orderToken?: string;
  orderId?: string;
  invoiceNumber?: string;
  additionalOrderId?: string;
  additionalInvoiceNumber?: string;
  createdIngredientName?: string;
  lastReviewComment?: string;
  lastResponseStatus?: number;
  lastResponseHeaders?: Record<string, string>;
  lastResponseBody?: Record<string, unknown>;
  initialPaidOrderCount?: number;
}

export type AppFixtures = {
  loginPage: LoginPage;
  apiHelper: ApiHelper;
  scenarioState: ScenarioState;
  ownerPage: Page;
  adminPage: Page;
  cashierPage: Page;
  platformPage: Page;
};

async function createRoleContext(
  browser: Browser,
  role: StaffRole | 'platform',
): Promise<BrowserContext> {
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  const statePath = path.join(AUTH_DIR, `${role}.json`);

  if (readyRoles.has(role) && fs.existsSync(statePath)) {
    const cachedContext = await browser.newContext({ storageState: statePath });
    const meUrl =
      role === 'platform'
        ? `${env.platformBaseUrl}/api/v1/platform/me`
        : `${env.tenantBaseUrl}/api/v1/auth/me`;
    const check = await cachedContext.request.get(meUrl).catch(() => null);
    if (check && check.ok()) {
      return cachedContext;
    }
    await cachedContext.close();
    readyRoles.delete(role);
  }

  const context = await browser.newContext();
  const page = await context.newPage();

  if (role === 'platform') {
    const platform = new PlatformAdminPage(page);
    await platform.gotoLogin();
    await platform.login(env.platformAdminEmail, env.platformAdminPassword);
    await platform.expectLoggedIn();
  } else {
    const creds = credentialsForRole(role);
    const login = new LoginPage(page);
    await login.goto();
    await login.login(creds.email, creds.password);
    await login.expectLoggedIn();
  }

  await context.storageState({ path: statePath });
  readyRoles.add(role);
  await page.close();
  return context;
}

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  apiHelper: async ({ request }, use) => {
    await use(new ApiHelper(request));
  },

  scenarioState: async ({}, use) => {
    await use({});
  },

  ownerPage: async ({ browser }, use) => {
    const context = await createRoleContext(browser, 'owner');
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  adminPage: async ({ browser }, use) => {
    const context = await createRoleContext(browser, 'admin');
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  cashierPage: async ({ browser }, use) => {
    const context = await createRoleContext(browser, 'cashier');
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  platformPage: async ({ browser }, use) => {
    const context = await createRoleContext(browser, 'platform');
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

export { expect } from '@playwright/test';
