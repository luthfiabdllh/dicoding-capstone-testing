import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export class StaffPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/staff`);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/staff/, { timeout: 15_000 });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }
}
