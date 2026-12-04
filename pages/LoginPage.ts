import { Page, Locator, expect } from '@playwright/test';
import { env } from '../support/env';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Kata sandi');
    this.loginButton = page.getByRole('button', { name: /^masuk$/i });
    this.errorAlert = page.getByRole('alert');
  }

  async goto(query = '') {
    const suffix = query ? (query.startsWith('?') ? query : `?${query}`) : '';
    await this.page.goto(`${env.tenantBaseUrl}/login${suffix}`, {
      waitUntil: 'domcontentloaded',
    });
    await this.emailInput.waitFor({ state: 'visible', timeout: 15_000 });
  }

  async gotoPath(path: string) {
    await this.page.goto(`${env.tenantBaseUrl}${path}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async loginWithEnter(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.passwordInput.press('Enter');
  }

  async logout() {
    const logoutBtn = this.page
      .getByRole('button', { name: /^keluar$/i })
      .locator('visible=true')
      .first();
    await expect(logoutBtn).toBeVisible({ timeout: 15_000 });
    await logoutBtn.click();
    await expect(this.page).toHaveURL(/\/login/, {
      timeout: env.defaultTimeout,
    });
  }

  async expectFieldError(message: string) {
    await expect(this.page.getByText(message).first()).toBeVisible({
      timeout: 5_000,
    });
  }

  async expectOnLoginPage() {
    await expect(this.page).toHaveURL(/\/login/, {
      timeout: env.defaultTimeout,
    });
    await expect(this.emailInput).toBeVisible({ timeout: 10_000 });
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  async expectLoggedIn() {
    await expect(this.page).toHaveURL(/\/(dashboard|app|cashier)/, {
      timeout: env.defaultTimeout,
    });
  }

  async expectErrorVisible() {
    await expect(this.errorAlert.first()).toBeVisible();
  }

  async expectValidationErrors() {
    await expect(
      this.page.getByText(/wajib|valid|tidak valid|harus diisi/i).first(),
    ).toBeVisible();
  }
}
