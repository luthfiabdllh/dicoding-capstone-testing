import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import { OwnerDashboardPage } from '../../pages/OwnerDashboardPage';

const { When, Then } = createBdd(test);

When(
  'the logged-in owner opens the dashboard overview page',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.gotoOverview();
  },
);

Then(
  'the owner dashboard overview page loads without errors',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectPageLoaded('/dashboard');
  },
);

When(
  'the logged-in owner opens the dashboard finance page',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.gotoFinance();
  },
);

Then(
  'the owner finance report loads without errors',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectPageLoaded('/dashboard/finance');
  },
);

When(
  'the logged-in owner opens the dashboard shifts page',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.gotoShifts();
  },
);

Then(
  'the owner shifts report loads without errors',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectPageLoaded('/dashboard/shifts');
  },
);

When(
  'the logged-in owner opens the assistant analytics page',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.gotoAssistant();
  },
);

Then(
  'the assistant analytics page loads without errors',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectPageLoaded('/assistant');
  },
);
