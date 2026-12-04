import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class OrderTrackingPage {
  constructor(readonly page: Page) {}

  async goto(orderToken: string) {
    await this.page.goto(
      `${env.publicBaseUrl}/orders/${encodeURIComponent(orderToken)}`,
      { waitUntil: 'domcontentloaded' },
    );
  }

  async getInvoiceNumber(): Promise<string> {
    const invoiceLocator = this.page.getByText(/\b\d{8}-\d{4}\b/).first();
    await expect(invoiceLocator).toBeVisible({ timeout: 15_000 });
    const text = (await invoiceLocator.innerText()).trim();
    const match = /\b\d{8}-\d{4}\b/.exec(text);
    if (!match?.[0]) {
      throw new Error(`Nomor pesanan tidak ditemukan pada halaman: ${text}`);
    }
    return match[0];
  }

  async expectStatusVisible(pattern: RegExp) {
    await expect(this.page.getByText(pattern).first()).toBeVisible({
      timeout: 15_000,
    });
  }

  async expectReviewCtaVisible() {
    await expect(
      this.page.getByText(/bagaimana pengalaman makanmu|how was your meal/i),
    ).toBeVisible({ timeout: 15_000 });
  }

  async expectReviewCtaHidden() {
    await expect(
      this.page.getByText(/bagaimana pengalaman makanmu|how was your meal/i),
    ).toHaveCount(0);
  }

  async clickStarOnCta(star: number) {
    await this.page.getByRole('button', { name: `${star} / 5` }).click();
    await expect(this.page).toHaveURL(/\/orders\/[^/]+\/review/);
  }
}
