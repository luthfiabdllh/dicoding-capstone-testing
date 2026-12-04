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
    await expect
      .poll(
        async () => {
          await this.page.reload();
          return this.page.getByText(comment).first().isVisible();
        },
        { timeout: 15_000, intervals: [1500, 2000, 3000] },
      )
      .toBeTruthy();
  }

  async openReviewAndFixLabel(
    comment: string,
    targetLabel: 'Positif' | 'Netral' | 'Negatif',
  ) {
    await this.page.getByText(comment).first().click();
    await this.page.getByRole('button', { name: targetLabel }).last().click();
    await this.page.getByRole('button', { name: /simpan label/i }).click();
    await expect(
      this.page.getByText(/label manual berhasil disimpan|manual/i).first(),
    ).toBeVisible();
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
