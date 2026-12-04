import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import {
  StoreSettingsPage,
  StoreSettingsSection,
} from '../../pages/StoreSettingsPage';

const { When, Then } = createBdd(test);

When(
  'the logged-in owner opens the store settings {string} section',
  async ({ ownerPage }, section: string) => {
    const settings = new StoreSettingsPage(ownerPage);
    await settings.gotoSection(section as StoreSettingsSection);
  },
);

Then(
  'the store settings {string} section loads without errors',
  async ({ ownerPage }, section: string) => {
    const settings = new StoreSettingsPage(ownerPage);
    await settings.expectSectionLoaded(section as StoreSettingsSection);
  },
);
