import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import { StaffPage } from '../../pages/StaffPage';

const { When, Then } = createBdd(test);

When(
  'the logged-in owner opens the staff management page',
  async ({ ownerPage }) => {
    const staff = new StaffPage(ownerPage);
    await staff.goto();
  },
);

Then(
  'the staff management page loads without errors',
  async ({ ownerPage }) => {
    const staff = new StaffPage(ownerPage);
    await staff.expectLoaded();
  },
);
