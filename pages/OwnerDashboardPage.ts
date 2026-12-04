import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export class OwnerDashboardPage {
  constructor(private readonly page: Page) {}

  async gotoOverview(): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/dashboard`);
  }

  async gotoFinance(): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/dashboard/finance`);
  }

  async gotoShifts(): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/dashboard/shifts`);
  }

  async gotoAssistant(): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/assistant`);
  }

  async expectPageLoaded(expectedPath: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(expectedPath), { timeout: 15_000 });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }
}
