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

  async goto() {
    await this.page.goto(`${env.tenantBaseUrl}/login`);
    await this.emailInput.waitFor({ state: 'visible' });
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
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
