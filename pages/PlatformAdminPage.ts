import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class PlatformAdminPage {
  constructor(readonly page: Page) {}

  async gotoLogin() {
    await this.page.goto(`${env.platformBaseUrl}/platform`);
    await this.page.waitForLoadState('networkidle');
  }

  async login(email: string, password: string) {
    const emailInput = this.page.getByLabel('Email');
    if (await emailInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await emailInput.fill(email);
      await this.page.getByLabel('Kata sandi').fill(password);
      await this.page.getByRole('button', { name: /^masuk$/i }).click();
    }
  }

  async expectLoggedIn() {
    await expect(
      this.page.getByText(/platform console|tenants/i).first(),
    ).toBeVisible({ timeout: env.defaultTimeout });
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
}
