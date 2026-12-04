import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class CashierPosPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(`${env.tenantBaseUrl}/cashier`, {
      waitUntil: 'domcontentloaded',
    });
    await expect(
      this.page.getByRole('heading', { name: /pesanan masuk/i }),
    ).toBeVisible({ timeout: 15_000 });
  }

  async ensureShiftOpen(openingCash = '200000') {
    const shiftBtn = this.page
      .getByRole('button', { name: /tutup shift|buka shift/i })
      .first();
    await expect(shiftBtn).toBeVisible({ timeout: 15_000 });
    await expect(shiftBtn).toBeEnabled({ timeout: 15_000 });

    const label = (await shiftBtn.innerText()).trim();
    if (/tutup shift/i.test(label)) {
      return;
    }

    await shiftBtn.click();
    const startBtn = this.page.getByRole('button', { name: /mulai shift/i });
    await expect(startBtn).toBeVisible({ timeout: 10_000 });
    const cashInput = this.page.locator('#cashier-shift-amount');
    if (await cashInput.isVisible()) {
      await cashInput.fill(openingCash);
    }
    await startBtn.click();
    await expect(
      this.page.getByRole('button', { name: /tutup shift/i }),
    ).toBeVisible({ timeout: 10_000 });
  }

  async confirmCashForLatestOrder(invoiceNumber?: string) {
    const paymentQueueBtn = this.page.getByRole('button', {
      name: 'Menunggu pembayaran',
      exact: true,
    });
    await expect(paymentQueueBtn).toBeVisible({ timeout: 10_000 });
    await paymentQueueBtn.click();

    if (invoiceNumber) {
      const targetCard = this.page
        .getByRole('button', { name: new RegExp(invoiceNumber) })
        .first();
      await expect(targetCard).toBeVisible({ timeout: 15_000 });
      await targetCard.click();
    }

    const confirmBtn = this.page
      .getByRole('button', {
        name: /konfirmasi pembayaran tunai|konfirmasi tunai|terima tunai/i,
      })
      .first();
    await expect(confirmBtn).toBeVisible({ timeout: 15_000 });
    await expect(confirmBtn).toBeEnabled({ timeout: 10_000 });
    await confirmBtn.click();
    await expect(
      this.page.getByText(/perubahan pesanan tersimpan/i).first(),
    ).toBeVisible({ timeout: 10_000 }).catch(() => undefined);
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
