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
    await this.page.goto(`${env.platformBaseUrl}/platform/tenants`, {
      waitUntil: 'domcontentloaded',
    });
    await expect(
      this.page.getByRole('heading', { name: /tenant/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
  }

  async searchTenants(keyword: string) {
    const searchInput = this.page.getByLabel(/cari tenant/i).first();
    await expect(searchInput).toBeVisible({ timeout: 10_000 });
    await searchInput.fill(keyword);
  }

  async openFirstTenantDetail() {
    const detailLink = this.page
      .locator('main a[href*="/platform/tenants/"]')
      .locator('visible=true')
      .first();
    await expect(detailLink).toBeVisible({ timeout: 15_000 });
    await detailLink.click();
    await expect(this.page).toHaveURL(/\/platform\/tenants\/[^/]+/, {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible();
  }

  async openCreateTenantModal() {
    const createBtn = this.page
      .getByRole('button', { name: /buat tenant/i })
      .first();
    await expect(createBtn).toBeVisible({ timeout: 10_000 });
    await createBtn.click();
    await expect(this.page.getByRole('dialog')).toBeVisible({
      timeout: 10_000,
    });
  }

  async submitCreateTenantModal() {
    const dialog = this.page.getByRole('dialog');
    const submitBtn = dialog
      .getByRole('button', { name: /buat tenant|simpan/i })
      .last();
    await submitBtn.click();
  }

  async gotoAssistant() {
    await this.page.goto(`${env.platformBaseUrl}/platform/assistant`, {
      waitUntil: 'domcontentloaded',
    });
    await expect(
      this.page.getByRole('heading', { name: /asisten ai/i }),
    ).toBeVisible({ timeout: 15_000 });
  }

  async openFirstAssistantTenantDetail() {
    const detailLink = this.page
      .locator('main a[href*="/platform/assistant/"]')
      .locator('visible=true')
      .first();
    await expect(detailLink).toBeVisible({ timeout: 15_000 });
    await detailLink.click();
    await expect(this.page).toHaveURL(/\/platform\/assistant\/[^/]+/, {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible();
  }

  async gotoSentiment() {
    await this.page.goto(`${env.platformBaseUrl}/platform/sentiment`, {
      waitUntil: 'domcontentloaded',
    });
    await expect(
      this.page.getByRole('heading', { name: /sentimen ulasan lintas tenant/i }),
    ).toBeVisible({ timeout: 15_000 });
  }

  async selectSentimentPeriod(label: '7 Hari' | '30 Hari' | '90 Hari' | '1 Tahun') {
    const btn = this.page.getByRole('button', { name: label, exact: true });
    await expect(btn).toBeVisible({ timeout: 10_000 });
    await btn.click();
  }

  async openFirstTenantSentimentDetail() {
    await this.page
      .getByRole('link', { name: /^detail$/i })
      .locator('visible=true')
      .first()
      .click();
    await expect(this.page).toHaveURL(/\/platform\/sentiment\/[^/]+/, {
      timeout: 15_000,
    });
    await expect(
      this.page.getByText(/distribusi rating bintang/i),
    ).toBeVisible({ timeout: 15_000 });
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
