import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export type ReportPeriodLabel = 'Hari ini' | '7 hari' | '30 hari' | 'Tanggal khusus';

export class OwnerDashboardPage {
  constructor(private readonly page: Page) {}

  async gotoOverview(query = ''): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/dashboard${query}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async gotoFinance(query = ''): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/dashboard/finance${query}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async gotoShifts(query = ''): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/dashboard/shifts${query}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async gotoAssistant(query = ''): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/assistant${query}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async expectPageLoaded(expectedPath: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(expectedPath), { timeout: 15_000 });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }

  async expectOverviewPanelsVisible(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: /dashboard owner/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.page.getByText('Penjualan sebelum pajak', { exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.page.getByText('Pajak terkumpul', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText('Total diterima', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText('Estimasi laba kotor', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText(/tren penjualan & profitabilitas harian/i).first()).toBeVisible();
    await expect(this.page.getByText(/proporsi metode pembayaran/i).first()).toBeVisible();
    await expect(this.page.getByText(/rekonsiliasi shift/i).first()).toBeVisible();
    await expect(this.page.getByText(/aktivitas inventori/i).first()).toBeVisible();
    await expect(this.page.getByText(/stok kritis/i).first()).toBeVisible();
    await expect(this.page.getByText(/kedaluwarsa/i).first()).toBeVisible();
  }

  async expectFinancePanelsVisible(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: /rincian keuangan/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.page.getByText('Pembentukan angka')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText('Metode pembayaran')).toBeVisible();
    await expect(this.page.getByText('Rekap pajak internal')).toBeVisible();
  }

  async expectShiftsLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: /riwayat shift/i })).toBeVisible({
      timeout: 15_000,
    });
    const tableHeader = this.page.getByRole('columnheader', { name: /kasir/i });
    const emptyState = this.page.getByText(/belum ada shift ditutup/i);
    await expect(tableHeader.or(emptyState).first()).toBeVisible({ timeout: 15_000 });
  }

  async expectAssistantPanelsVisible(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: /asisten ai/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.page.getByText('Percakapan', { exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.page.getByText('Item masuk keranjang', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText('Berakhir dengan pesanan', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText('Biaya LLM', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText(/tren interaksi & konversi harian/i).first()).toBeVisible();
    await expect(this.page.getByText(/corong konversi pemesanan ai/i).first()).toBeVisible();
    await expect(this.page.getByText(/ekonomi token & efisiensi biaya llm/i).first()).toBeVisible();
  }

  async selectPeriod(label: ReportPeriodLabel): Promise<void> {
    const controls = this.page.getByLabel('Periode laporan');
    await expect(controls).toBeVisible({ timeout: 10_000 });
    await controls.getByRole('button', { name: label, exact: true }).click();
  }

  async applyCustomRange(from: string, to: string): Promise<void> {
    await this.selectPeriod('Tanggal khusus');
    await this.page.getByLabel('Mulai').fill(from);
    await this.page.getByLabel('Selesai').fill(to);
    await this.page.getByRole('button', { name: 'Terapkan' }).click();
  }

  async expectCustomRangeValidationError(pattern: RegExp): Promise<void> {
    await expect(this.page.getByText(pattern)).toBeVisible({ timeout: 10_000 });
  }

  async expectInvalidRangeBanner(pattern: RegExp): Promise<void> {
    await expect(this.page.getByText(pattern)).toBeVisible({ timeout: 10_000 });
  }

  async clickDrillDown(label: RegExp): Promise<void> {
    const link = this.page.getByRole('link', { name: label }).first();
    await expect(link).toBeVisible({ timeout: 10_000 });
    await link.click();
  }

  async getPaidOrderCount(): Promise<number> {
    const note = this.page.getByText(/\d+\s+transaksi Paid/i).first();
    await expect(note).toBeVisible({ timeout: 15_000 });
    const text = (await note.textContent()) ?? '';
    const match = text.match(/(\d+)\s+transaksi Paid/i);
    if (!match) {
      throw new Error(`Could not parse paid order count from "${text}"`);
    }
    return Number(match[1]);
  }
}
