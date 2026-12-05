import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export class StaffPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/staff`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/staff/, { timeout: 15_000 });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(this.page.getByText(/terjadi kesalahan tak terduga/i)).toHaveCount(0);
  }

  async expectScopeHeading(roleLabel: 'Admin' | 'Kasir'): Promise<void> {
    await expect(
      this.page.getByRole('heading', { name: new RegExp(`kelola ${roleLabel}`, 'i') }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      this.page.getByRole('button', { name: new RegExp(`tambah ${roleLabel}`, 'i') }),
    ).toBeVisible();
  }

  async expectAtLeastOneAccountVisible(): Promise<void> {
    const firstRow = this.page.locator('tbody tr').first();
    await expect(firstRow).toBeVisible({ timeout: 15_000 });
  }

  async openCreateModalAndSubmitEmpty(roleLabel: 'Admin' | 'Kasir'): Promise<void> {
    await this.page
      .getByRole('button', { name: new RegExp(`tambah ${roleLabel}`, 'i') })
      .click();
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    await dialog.locator('button[type="submit"]').click();
  }

  async openFirstRowActionModalAndSubmitInvalid(
    action: 'Password' | 'PIN',
    invalidValue: string,
  ): Promise<void> {
    const firstRow = this.page.locator('tbody tr').first();
    await expect(firstRow).toBeVisible({ timeout: 15_000 });
    await firstRow.getByRole('button', { name: action, exact: true }).click();
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    const input = dialog.locator('input').first();
    await input.fill(invalidValue);
    await dialog.locator('button[type="submit"]').click();
  }

  async expectValidationMessage(message: string): Promise<void> {
    await expect(this.page.getByText(message).first()).toBeVisible({
      timeout: 10_000,
    });
  }
}
