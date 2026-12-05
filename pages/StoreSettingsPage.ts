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
    await this.page.goto(`${env.tenantBaseUrl}/settings/${section}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async expectSectionLoaded(section: StoreSettingsSection): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/settings/${section}`), {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }

  async submitTaxRate(rate: string): Promise<void> {
    const input = this.page.locator('#tax-rate');
    await expect(input).toBeVisible({ timeout: 15_000 });
    await input.fill(rate);
    await this.page.getByRole('button', { name: /simpan tarif/i }).click();
  }

  async expectValidationMessage(message: string): Promise<void> {
    await expect(this.page.getByText(message).first()).toBeVisible({
      timeout: 10_000,
    });
  }

  async searchProducts(query: string): Promise<void> {
    const input = this.page.getByLabel('Cari menu');
    await expect(input).toBeVisible({ timeout: 15_000 });
    await input.fill(query);
    await this.page.getByRole('button', { name: 'Cari', exact: true }).click();
    await expect(this.page).toHaveURL(new RegExp(`search=${encodeURIComponent(query)}`), {
      timeout: 10_000,
    });
  }

  async openNewCategoryModalAndSubmitEmpty(): Promise<void> {
    const button = this.page.getByRole('button', { name: /kategori/i }).first();
    await expect(button).toBeVisible({ timeout: 15_000 });
    await button.click();
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    await dialog.locator('button[type="submit"]').click();
  }

  async searchTables(query: string): Promise<void> {
    const input = this.page.getByLabel('Cari meja');
    await expect(input).toBeVisible({ timeout: 15_000 });
    await input.fill(query);
    await this.page.getByRole('button', { name: 'Cari', exact: true }).click();
    await expect(this.page).toHaveURL(new RegExp(`search=${encodeURIComponent(query)}`), {
      timeout: 10_000,
    });
  }

  async openNewTableModalAndSubmitEmpty(): Promise<void> {
    const button = this.page.getByRole('button', { name: /tambah meja/i });
    await expect(button).toBeVisible({ timeout: 15_000 });
    await button.click();
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    await dialog.locator('button[type="submit"]').click();
  }

  async openNewProductEditor(): Promise<void> {
    const link = this.page.getByRole('link', { name: /produk/i }).first();
    await expect(link).toBeVisible({ timeout: 15_000 });
    await link.click();
    await expect(this.page).toHaveURL(/\/settings\/products\/new/, { timeout: 15_000 });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
  }

  async submitEmptyProductEditor(): Promise<void> {
    const saveBtn = this.page.getByRole('button', { name: /simpan produk/i });
    await expect(saveBtn).toBeVisible({ timeout: 15_000 });
    await saveBtn.click();
  }

  async openFirstExistingProductEditor(): Promise<void> {
    const editLink = this.page
      .locator('main a[href*="/settings/products/"]')
      .filter({ hasNotText: /\+\s*produk/i })
      .first();
    await expect(editLink).toBeVisible({ timeout: 15_000 });
    await editLink.click();
    await expect(this.page).toHaveURL(/\/settings\/products\/(?!new)[^/?#]+/, {
      timeout: 15_000,
    });
    await expect(
      this.page.getByRole('heading', { name: /^edit\s/i }),
    ).toBeVisible({ timeout: 15_000 });
  }
}
