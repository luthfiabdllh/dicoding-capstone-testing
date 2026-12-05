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

  async selectCategory(categoryName: string) {
    const btn = this.page
      .getByRole('button', { name: new RegExp(`^${categoryName}$`, 'i') })
      .first();
    await expect(btn).toBeVisible({ timeout: 10_000 });
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
  }

  async searchMenu(keyword: string) {
    const searchbox = this.page.getByRole('searchbox').first();
    await expect(searchbox).toBeVisible({ timeout: 10_000 });
    await searchbox.fill(keyword);
  }

  async addFirstAvailableItem() {
    const addBtn = this.page
      .getByRole('button', { name: /tambah|pilih |\+/i })
      .first();
    await addBtn.click();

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

  async openCartIfMobile() {
    const phoneInput = this.page
      .locator('input[name="customerPhone"]:visible')
      .first();
    if (!(await phoneInput.isVisible({ timeout: 1000 }).catch(() => false))) {
      const openCartBtn = this.page
        .getByRole('button', { name: /keranjang|lihat pesanan|\d+\s+item/i })
        .first();
      if (await openCartBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        await openCartBtn.click();
      }
    }
  }

  async incrementFirstCartItem() {
    const incBtn = this.page
      .getByRole('button', { name: /^tambah /i })
      .locator('visible=true')
      .first();
    await expect(incBtn).toBeVisible({ timeout: 10_000 });
    await incBtn.click();
  }

  async decrementFirstCartItem() {
    const decBtn = this.page
      .getByRole('button', { name: /^kurangi /i })
      .locator('visible=true')
      .first();
    await expect(decBtn).toBeVisible({ timeout: 10_000 });
    await decBtn.click();
  }

  async removeFirstCartItem() {
    const removeBtn = this.page
      .getByRole('button', { name: /^hapus /i })
      .locator('visible=true')
      .first();
    await expect(removeBtn).toBeVisible({ timeout: 10_000 });
    await removeBtn.click();
  }

  async expectCartEmpty() {
    await expect(
      this.page.getByText(/keranjang kosong/i).locator('visible=true').first(),
    ).toBeVisible({ timeout: 10_000 });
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

  async submitCheckoutForm(input: {
    customerPhone: string;
    customerName?: string;
    method: 'cash' | 'qris';
  }) {
    await this.openCartIfMobile();

    const phoneInput = this.page
      .locator('input[name="customerPhone"]:visible')
      .first();
    await expect(phoneInput).toBeVisible({ timeout: 10_000 });
    await phoneInput.fill(input.customerPhone);

    if (input.customerName !== undefined) {
      const nameInput = this.page
        .locator('input[name="customerName"]:visible')
        .first();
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
  }

  async checkout(input: {
    customerPhone: string;
    customerName?: string;
    method: 'cash' | 'qris';
  }): Promise<string> {
    await this.submitCheckoutForm(input);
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
