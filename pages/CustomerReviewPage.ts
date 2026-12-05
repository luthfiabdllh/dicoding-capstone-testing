import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class CustomerReviewPage {
  constructor(readonly page: Page) {}

  async goto(orderToken: string) {
    await this.page.goto(
      `${env.publicBaseUrl}/orders/${encodeURIComponent(orderToken)}/review`,
      { waitUntil: 'domcontentloaded' },
    );
  }

  async switchLanguage(code: 'en' | 'id') {
    await this.page
      .getByRole('button', { name: new RegExp(`^${code}$`, 'i') })
      .click();
  }

  async selectRating(star: number) {
    const radios = this.page.getByRole('radio');
    await expect(radios.nth(star - 1)).toBeVisible({ timeout: 15_000 });
    await radios.nth(star - 1).click();
  }

  async toggleTag(label: string) {
    await this.page
      .getByRole('button', { name: new RegExp(label, 'i') })
      .click();
  }

  async fillComment(comment: string) {
    await this.page.locator('#review-comment').fill(comment);
  }

  async submit() {
    await this.page
      .getByRole('button', { name: /kirim ulasan|send review/i })
      .click();
  }

  async expectThanksVisible() {
    await expect(
      this.page.getByText(/terima kasih atas ulasanmu|thanks for telling us/i),
    ).toBeVisible({ timeout: 15_000 });
  }

  async expectAlreadyReviewedVisible() {
    await expect(
      this.page.getByText(
        /pesanan ini sudah pernah kamu ulas|you've already reviewed this order/i,
      ),
    ).toBeVisible({ timeout: 15_000 });
  }

  async expectUnpaidOrderGuardVisible() {
    await expect(this.page.getByText(/pesanan belum dibayar/i)).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      this.page.getByRole('button', { name: /kirim ulasan|send review/i }),
    ).toHaveCount(0);
  }

  async expectOrderNotFoundVisible() {
    await expect(this.page.getByText(/pesanan tidak ditemukan/i)).toBeVisible({
      timeout: 15_000,
    });
  }
}
