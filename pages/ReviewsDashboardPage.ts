import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class ReviewsDashboardPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(`${env.tenantBaseUrl}/reviews`);
    await expect(
      this.page.getByRole('heading', { name: /ulasan pelanggan/i }),
    ).toBeVisible();
  }

  async filterBy(label: 'Semua' | 'Negatif' | 'Perlu dicek' | 'Positif' | 'Netral') {
    await this.page.getByRole('button', { name: label, exact: true }).click();
  }

  async waitForReviewWithComment(comment: string) {
    await expect(this.page.getByText(comment).first()).toBeVisible({
      timeout: 15_000,
    });
  }

  async openReviewAndFixLabel(
    comment: string,
    targetLabel: 'Positif' | 'Netral' | 'Negatif',
  ) {
    await this.page.getByText(comment).first().click();
    const editor = this.page.locator('aside').last();
    await editor.locator('button', { hasText: targetLabel }).first().click();
    await editor.locator('button', { hasText: /simpan label/i }).first().click();
    await expect(
      this.page.getByText(/label manual berhasil disimpan|manual/i).first(),
    ).toBeVisible({ timeout: 10_000 });
  }

  async expectOwnerReadOnly() {
    await expect(
      this.page.getByText(/hanya admin yang dapat mengubah label manual|mode baca saja/i).first(),
    ).toBeVisible();
  }

  async clickExportCsv() {
    await this.page
      .getByRole('button', { name: /ekspor dataset csv/i })
      .click();
  }
}
