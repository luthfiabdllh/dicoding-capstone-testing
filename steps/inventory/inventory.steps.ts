import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { InventoryPage, InventorySection } from '../../pages/InventoryPage';

const { When, Then } = createBdd(test);

When(
  'the logged-in admin opens the inventory {string} section',
  async ({ adminPage }, section: string) => {
    const inventory = new InventoryPage(adminPage);
    await inventory.gotoSection(section as InventorySection);
  },
);

Then(
  'the inventory {string} section loads without errors',
  async ({ adminPage }, section: string) => {
    const inventory = new InventoryPage(adminPage);
    await inventory.expectSectionLoaded(section as InventorySection);
  },
);

When(
  'the logged-in owner opens the inventory warehouse section',
  async ({ ownerPage }) => {
    const inventory = new InventoryPage(ownerPage);
    await inventory.gotoSection('warehouse');
  },
);

Then(
  'the owner sees warehouse stock without the add ingredient button',
  async ({ ownerPage }) => {
    const inventory = new InventoryPage(ownerPage);
    await inventory.expectAddIngredientHiddenForOwner();
  },
);

When(
  'the admin opens the first ingredient detail in warehouse',
  async ({ adminPage }) => {
    const inventory = new InventoryPage(adminPage);
    await inventory.openFirstWarehouseDetail();
  },
);

Then('the ingredient detail page loads without errors', async ({ adminPage }) => {
  await expect(adminPage.locator('main')).toBeVisible();
  await expect(
    adminPage.getByText(/terjadi kesalahan tak terduga/i),
  ).toHaveCount(0);
});

When('the admin opens the add ingredient modal', async ({ adminPage }) => {
  const inventory = new InventoryPage(adminPage);
  await inventory.openAddIngredientModal();
});

When(
  'the admin submits the ingredient form with name {string} and threshold {string}',
  async ({ adminPage }, name: string, threshold: string) => {
    const inventory = new InventoryPage(adminPage);
    await inventory.submitIngredientForm(name, threshold);
  },
);

When(
  'the admin creates a unique E2E ingredient with threshold {string}',
  async ({ adminPage, scenarioState }, threshold: string) => {
    const uniqueName = `Bahan E2E ${Date.now().toString().slice(-6)}`;
    scenarioState.lastResponseBody = { ingredientName: uniqueName };
    const inventory = new InventoryPage(adminPage);
    await inventory.submitIngredientForm(uniqueName, threshold);
    await expect(adminPage.getByRole('dialog')).toBeHidden({ timeout: 10_000 });
  },
);

Then(
  'the newly created E2E ingredient appears in the warehouse search results',
  async ({ adminPage, scenarioState }) => {
    const name = String(scenarioState.lastResponseBody?.ingredientName ?? '');
    const inventory = new InventoryPage(adminPage);
    await inventory.searchWarehouse(name);
    await expect(adminPage.getByText(name).first()).toBeVisible({
      timeout: 15_000,
    });
  },
);

Then(
  'the admin sees the inventory validation message {string}',
  async ({ adminPage }, message: string) => {
    await expect(adminPage.getByText(message).first()).toBeVisible({
      timeout: 5_000,
    });
  },
);

When('the admin submits the empty purchase draft form', async ({ adminPage }) => {
  const inventory = new InventoryPage(adminPage);
  await inventory.submitPurchaseDraft();
});

When('the admin opens the first menu recipe editor', async ({ adminPage }) => {
  const inventory = new InventoryPage(adminPage);
  await inventory.openFirstRecipeEditor();
});

Then('the recipe editor page loads with save controls', async ({ adminPage }) => {
  await expect(
    adminPage.getByRole('button', { name: /simpan resep/i }),
  ).toBeVisible();
});
