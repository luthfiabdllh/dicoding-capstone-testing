import { Page, Locator, expect } from '@playwright/test';
import { env } from '../support/env';

export class CustomerMenuPage {
  readonly page: Page;
  readonly menuHeading: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menuHeading = page.getByRole('heading').first();
    this.checkoutButton = page.getByRole('button', {
      name: /pesan sekarang|buat pesanan|lanjut bayar|checkout/i,
    });
  }

  async goto(tableToken: string) {
    await this.page.goto(
      `${env.publicBaseUrl}/menu/${encodeURIComponent(tableToken)}`,
      { waitUntil: 'domcontentloaded' },
    );
  }

  async expectCatalogLoaded() {
    await expect(this.menuHeading).toBeVisible({ timeout: 15_000 });
    await expect(
      this.page.getByRole('button', { name: /tambah|pilih |\+/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
  }

  async addFirstAvailableItem() {
    const addBtn = this.page
      .getByRole('button', { name: /tambah|pilih |\+/i })
      .first();
    await addBtn.click();

    // Jika item membuka modal pilihan opsi, klik tombol konfirmasi di dalam modal
    const dialog = this.page.getByRole('dialog');
    if (await dialog.isVisible({ timeout: 1500 }).catch(() => false)) {
      const modalSubmit = dialog
        .getByRole('button', { name: /tambah|simpan/i })
        .last();
      if (await modalSubmit.isVisible({ timeout: 1500 }).catch(() => false)) {
        await modalSubmit.click();
      }
    }
  }

  async expectRecommendationVisible() {
    const rec = this.page
      .getByText(
        /pilihan untuk kamu|cocok ditambah|cocok dengan|rekomendasi|sering dipesan/i,
      )
      .first();
    if (!(await rec.isVisible().catch(() => false))) {
      const openCartBtn = this.page
        .getByRole('button', { name: /keranjang|lihat pesanan|\d+\s+item/i })
        .first();
      if (await openCartBtn.isVisible().catch(() => false)) {
        await openCartBtn.click();
      }
    }
    await expect(rec).toBeVisible({ timeout: 10_000 });
  }

  async checkout(input: {
    customerPhone: string;
    customerName?: string;
    method: 'cash' | 'qris';
  }): Promise<string> {
    const phoneInput = this.page.locator('input[name="customerPhone"]:visible').first();
    if (!(await phoneInput.isVisible({ timeout: 1000 }).catch(() => false))) {
      const openCartBtn = this.page
        .getByRole('button', { name: /keranjang|lihat pesanan|\d+\s+item/i })
        .first();
      if (await openCartBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        await openCartBtn.click();
      }
    }

    await expect(phoneInput).toBeVisible({ timeout: 10_000 });
    await phoneInput.fill(input.customerPhone);

    if (input.customerName) {
      const nameInput = this.page.locator('input[name="customerName"]:visible').first();
      if (await nameInput.isVisible({ timeout: 1000 }).catch(() => false)) {
        await nameInput.fill(input.customerName);
      }
    }

    const methodBtn = this.page
      .getByRole('button', {
        name: input.method === 'cash' ? /tunai|cash/i : /qris/i,
      })
      .locator('visible=true')
      .first();
    if (await methodBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await methodBtn.click();
    }

    await this.checkoutButton.locator('visible=true').first().click();
    await expect(this.page).toHaveURL(/\/orders\/[^/]+/, {
      timeout: env.defaultTimeout,
    });

    const match = /\/orders\/([^/?#]+)/.exec(this.page.url());
    if (!match?.[1]) {
      throw new Error(`orderToken tidak ditemukan pada URL: ${this.page.url()}`);
    }
    return match[1];
  }
}
