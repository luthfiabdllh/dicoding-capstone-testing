import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class PlatformAdminPage {
  constructor(readonly page: Page) {}

  async gotoLogin() {
    await this.page.goto(`${env.platformBaseUrl}/platform/tenants`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async login(email: string, password: string) {
    const emailInput = this.page.getByLabel('Email');
    const nav = this.page.getByRole('navigation', { name: 'Platform Admin' });
    await Promise.race([
      emailInput.waitFor({ state: 'visible', timeout: 15_000 }),
      nav.waitFor({ state: 'visible', timeout: 15_000 }),
    ]);
    if (await emailInput.isVisible()) {
      await emailInput.fill(email);
      await this.page.getByLabel('Kata sandi').fill(password);
      await this.page.getByRole('button', { name: /^masuk$/i }).click();
    }
  }

  async expectLoggedIn() {
    await expect(
      this.page.getByRole('navigation', { name: 'Platform Admin' }),
    ).toBeVisible({ timeout: env.defaultTimeout });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
  }

  async gotoTenants() {
    await this.page.goto(`${env.platformBaseUrl}/platform/tenants`);
    await expect(
      this.page.getByRole('heading', { name: /tenant/i }).first(),
    ).toBeVisible();
  }

  async gotoAssistant() {
    await this.page.goto(`${env.platformBaseUrl}/platform/assistant`);
    await expect(
      this.page.getByRole('heading', { name: /asisten ai/i }),
    ).toBeVisible();
  }

  async gotoSentiment() {
    await this.page.goto(`${env.platformBaseUrl}/platform/sentiment`);
    await expect(
      this.page.getByRole('heading', { name: /sentimen ulasan lintas tenant/i }),
    ).toBeVisible();
  }

  async openFirstTenantSentimentDetail() {
    await this.page.getByRole('link', { name: /^detail$/i }).first().click();
    await expect(this.page).toHaveURL(/\/platform\/sentiment\/[^/]+/);
    await expect(
      this.page.getByText(/distribusi rating bintang/i),
    ).toBeVisible();
  }

  async clickReloadSentimentModel() {
    await this.page.getByRole('button', { name: /reload model s3/i }).click();
  }

  async submitLoginForm(email: string, password: string) {
    const emailInput = this.page.getByLabel('Email');
    await emailInput.waitFor({ state: 'visible', timeout: 15_000 });
    await emailInput.fill(email);
    await this.page.getByLabel('Kata sandi').fill(password);
    await this.page.getByRole('button', { name: /^masuk$/i }).click();
  }

  async expectLoginFormVisible() {
    await expect(
      this.page.getByRole('heading', { name: /platform admin/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByLabel('Email')).toBeVisible({ timeout: 10_000 });
  }

  async expectLoginErrorVisible() {
    await expect(this.page.getByRole('alert').first()).toBeVisible({
      timeout: 10_000,
    });
  }

  async expectFieldError(message: string) {
    await expect(this.page.getByText(message).first()).toBeVisible({
      timeout: 5_000,
    });
  }

  async logout() {
    const logoutBtn = this.page
      .getByRole('button', { name: /^keluar$/i })
      .locator('visible=true')
      .first();
    await expect(logoutBtn).toBeVisible({ timeout: 15_000 });
    await logoutBtn.click();
    await this.expectLoginFormVisible();
  }
}
