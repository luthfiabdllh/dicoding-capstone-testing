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
      `${env.tenantBaseUrl}/menu/${encodeURIComponent(tableToken)}`,
    );
    await this.page.waitForLoadState('networkidle');
  }

  async expectCatalogLoaded() {
    await expect(this.menuHeading).toBeVisible();
    await expect(
      this.page.getByRole('button', { name: /tambah|\+/i }).first(),
    ).toBeVisible();
  }

  async addFirstAvailableItem() {
    const addBtn = this.page
      .getByRole('button', { name: /tambah|\+/i })
      .first();
    await addBtn.click();

    // Jika item membuka modal pilihan opsi, klik tombol konfirmasi di dalam modal
    const modalSubmit = this.page.getByRole('button', {
      name: /tambah ke keranjang|simpan/i,
    });
    if (await modalSubmit.isVisible({ timeout: 1500 }).catch(() => false)) {
      await modalSubmit.click();
    }
  }

  async expectRecommendationVisible() {
    await expect(
      this.page.getByText(/cocok dengan|rekomendasi|sering dipesan/i).first(),
    ).toBeVisible({ timeout: 10_000 });
  }

  async checkout(input: {
    customerPhone: string;
    customerName?: string;
    method: 'cash' | 'qris';
  }): Promise<string> {
    const openCartBtn = this.page.getByRole('button', {
      name: /keranjang|lihat pesanan/i,
    });
    if (await openCartBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await openCartBtn.click();
    }

    const phoneInput = this.page.getByLabel(/telepon|nomor hp|whatsapp/i);
    await phoneInput.fill(input.customerPhone);

    if (input.customerName) {
      const nameInput = this.page.getByLabel(/nama/i);
      if (await nameInput.isVisible({ timeout: 1000 }).catch(() => false)) {
        await nameInput.fill(input.customerName);
      }
    }

    const methodBtn = this.page.getByRole('radio', {
      name: input.method === 'cash' ? /tunai|cash/i : /qris/i,
    });
    if (await methodBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await methodBtn.click();
    } else {
      await this.page
        .getByText(input.method === 'cash' ? /tunai|cash/i : /qris/i)
        .first()
        .click();
    }

    await this.checkoutButton.first().click();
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
