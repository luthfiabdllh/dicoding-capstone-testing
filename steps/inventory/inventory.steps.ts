import { createBdd } from 'playwright-bdd';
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
