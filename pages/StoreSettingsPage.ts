import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export type StoreSettingsSection =
  | 'restaurant'
  | 'info'
  | 'tax'
  | 'products'
  | 'tables';

export class StoreSettingsPage {
  constructor(private readonly page: Page) {}

  async gotoSection(section: StoreSettingsSection): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/settings/${section}`);
  }

  async expectSectionLoaded(section: StoreSettingsSection): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/settings/${section}`), {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }
}
