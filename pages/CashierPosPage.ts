import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class CashierPosPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(`${env.tenantBaseUrl}/cashier`);
    await this.page.waitForLoadState('networkidle');
  }

  async ensureShiftOpen(openingCash = '200000') {
    const openBtn = this.page.getByRole('button', { name: /buka shift/i });
    if (await openBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      const cashInput = this.page.getByLabel(/kas awal|modal awal|opening/i);
      if (await cashInput.isVisible({ timeout: 1000 }).catch(() => false)) {
        await cashInput.fill(openingCash);
      }
      await openBtn.click();
      await expect(
        this.page.getByText(/shift dibuka|shift aktif|tutup shift/i).first(),
      ).toBeVisible();
    }
  }

  async confirmCashForLatestOrder() {
    const confirmBtn = this.page
      .getByRole('button', { name: /konfirmasi tunai|terima tunai/i })
      .first();
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();
  }

  async transitionOrderToDelivered() {
    for (const label of [/mulai proses|proses/i, /siap disajikan|siap/i, /selesai|antar|delivered/i]) {
      const btn = this.page.getByRole('button', { name: label }).first();
      if (await btn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await btn.click();
      }
    }
  }

  async expectComplaintVisible() {
    await expect(
      this.page.getByText(/keluhan|komplain/i).first(),
    ).toBeVisible({ timeout: 15_000 });
  }
}
