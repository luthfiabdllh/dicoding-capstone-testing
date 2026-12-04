import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export type InventorySection =
  | 'warehouse'
  | 'purchases'
  | 'recipes'
  | 'expiry'
  | 'stock-opname'
  | 'restock';

export class InventoryPage {
  constructor(private readonly page: Page) {}

  async gotoSection(section: InventorySection): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/inventory/${section}`);
  }

  async expectSectionLoaded(section: InventorySection): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/inventory/${section}`), {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    // Pastikan tidak ada error boundary / crash page
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }
}
