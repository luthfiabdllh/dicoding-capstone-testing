import { expect, Page } from '@playwright/test';
import { env } from '../support/env';

export type InventorySection =
  | 'warehouse'
  | 'purchases'
  | 'recipes'
  | 'expiry'
  | 'stock-opname'
  | 'restock'
  | 'restock/drafts'
  | 'purchases/new';

export class InventoryPage {
  constructor(private readonly page: Page) {}

  async gotoSection(section: InventorySection): Promise<void> {
    await this.page.goto(`${env.tenantBaseUrl}/inventory/${section}`, {
      waitUntil: 'domcontentloaded',
    });
  }

  async expectSectionLoaded(section: InventorySection): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`/inventory/${section}`), {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible({ timeout: 15_000 });
    await expect(
      this.page.getByText(/terjadi kesalahan tak terduga/i),
    ).toHaveCount(0);
  }

  async expectAddIngredientHiddenForOwner(): Promise<void> {
    await expect(
      this.page.getByRole('heading', { name: /stok bahan/i }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      this.page.getByRole('button', { name: /tambah bahan/i }),
    ).toHaveCount(0);
  }

  async searchWarehouse(keyword: string): Promise<void> {
    const searchInput = this.page.getByPlaceholder(/cari bahan/i);
    await expect(searchInput).toBeVisible({ timeout: 15_000 });
    await searchInput.fill(keyword);
  }

  async openFirstWarehouseDetail(): Promise<void> {
    const detailBtn = this.page
      .getByRole('button', { name: /^detail$/i })
      .or(this.page.getByRole('link', { name: /^detail$/i }))
      .locator('visible=true')
      .first();
    await expect(detailBtn).toBeVisible({ timeout: 15_000 });
    await detailBtn.click();
    await expect(this.page).toHaveURL(/\/inventory\/warehouse\/[^/]+/, {
      timeout: 15_000,
    });
    await expect(this.page.locator('main')).toBeVisible();
  }

  async openAddIngredientModal(): Promise<void> {
    const addBtn = this.page
      .getByRole('button', { name: /tambah bahan/i })
      .first();
    await expect(addBtn).toBeVisible({ timeout: 15_000 });
    await addBtn.click();
    await expect(
      this.page.getByRole('heading', { name: /tambah bahan/i }),
    ).toBeVisible({ timeout: 10_000 });
  }

  async submitIngredientForm(name: string, threshold: string): Promise<void> {
    const dialog = this.page.getByRole('dialog');
    await dialog.getByLabel(/nama bahan/i).fill(name);
    await dialog.getByLabel(/batas minimum/i).fill(threshold);
    await dialog.getByRole('button', { name: /^simpan$/i }).click();
  }

  async submitPurchaseDraft(): Promise<void> {
    const saveDraftBtn = this.page
      .getByRole('button', { name: /simpan draf/i })
      .first();
    await expect(saveDraftBtn).toBeVisible({ timeout: 15_000 });
    await saveDraftBtn.click();
  }

  async openFirstRecipeEditor(): Promise<void> {
    const recipeLink = this.page
      .locator('main a[href*="/inventory/recipes/"]')
      .first();
    await expect(recipeLink).toBeVisible({ timeout: 15_000 });
    await recipeLink.click();
    await expect(this.page).toHaveURL(/\/inventory\/recipes\/[^/]+/, {
      timeout: 15_000,
    });
    await expect(
      this.page.getByRole('button', { name: /simpan resep/i }),
    ).toBeVisible({ timeout: 15_000 });
  }

  async createPurchaseDraftForIngredient(
    ingredientName: string,
    quantity: string,
    totalCost: string,
  ): Promise<void> {
    await this.gotoSection('purchases/new');
    const combobox = this.page.getByRole('combobox', { name: /^bahan$/i }).first();
    await expect(combobox).toBeVisible({ timeout: 15_000 });
    await combobox.click();
    const option = this.page
      .getByRole('option', { name: new RegExp(ingredientName, 'i') })
      .first();
    await expect(option).toBeVisible({ timeout: 10_000 });
    await option.click();

    const qtyInput = this.page.getByLabel(/^jumlah/i).first();
    await qtyInput.fill(quantity);

    const costInput = this.page.getByLabel(/total biaya/i).first();
    await costInput.fill(totalCost);

    await this.submitPurchaseDraft();
    await expect(this.page).toHaveURL(/\/inventory\/purchases\/[0-9a-f-]+/i, {
      timeout: 15_000,
    });
  }

  async receiveCurrentPurchase(): Promise<void> {
    const receiveBtn = this.page.getByRole('button', { name: /terima stok/i });
    await expect(receiveBtn).toBeVisible({ timeout: 15_000 });
    await receiveBtn.click();
    await expect(
      this.page.getByText(/pembelian diterima|diterima/i).first(),
    ).toBeVisible({ timeout: 15_000 });
  }
}
