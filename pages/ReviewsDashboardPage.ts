import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export type ReviewFilterLabel =
  | 'Semua'
  | 'Negatif'
  | 'Perlu dicek'
  | 'Positif'
  | 'Netral';

export class ReviewsDashboardPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(`${env.tenantBaseUrl}/reviews`, {
      waitUntil: 'domcontentloaded',
    });
    await expect(
      this.page.getByRole('heading', { name: /ulasan pelanggan/i }),
    ).toBeVisible({ timeout: 15_000 });
  }

  async filterBy(label: ReviewFilterLabel) {
    const button = this.page.getByRole('button', { name: label, exact: true });
    await expect(button).toBeVisible({ timeout: 10_000 });
    await button.click();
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

  async openFirstReviewItem() {
    const reviewItem = this.page
      .locator('main button')
      .filter({ hasText: /★|bintang|menunggu ai|positif|netral|negatif|tanpa komentar/i })
      .first();
    await expect(reviewItem).toBeVisible({ timeout: 15_000 });
    await reviewItem.click();
  }

  async expectOwnerReadOnly() {
    await expect(
      this.page
        .getByText(/hanya admin yang dapat mengubah label manual|mode baca saja/i)
        .first(),
    ).toBeVisible({ timeout: 10_000 });
    await expect(
      this.page.getByRole('button', { name: /simpan label/i }),
    ).toHaveCount(0);
  }

  async clickExportCsv() {
    await this.page
      .getByRole('button', { name: /ekspor dataset csv/i })
      .click();
  }
}
