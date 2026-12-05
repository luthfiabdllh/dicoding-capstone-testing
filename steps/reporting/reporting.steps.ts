import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import { OwnerDashboardPage, ReportPeriodLabel } from '../../pages/OwnerDashboardPage';
import { env } from '../../support/env';

const { When, Then } = createBdd(test);

function formatDateOffset(daysOffset: number): string {
  const date = new Date(Date.now() + daysOffset * 86_400_000);
  return date.toISOString().slice(0, 10);
}

When('the logged-in owner opens the dashboard overview page', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.gotoOverview();
});

Then('the owner dashboard overview page loads without errors', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.expectPageLoaded('/dashboard');
});

Then(
  'the owner sees all dashboard KPI cards and operational panels',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectOverviewPanelsVisible();
  },
);

When(
  'the owner selects the {string} reporting period',
  async ({ ownerPage }, label: string) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.selectPeriod(label as ReportPeriodLabel);
  },
);

Then(
  'the reporting URL reflects period {string}',
  async ({ ownerPage }, period: string) => {
    await expect(ownerPage).toHaveURL(new RegExp(`[?&]period=${period}\\b`), {
      timeout: 10_000,
    });
  },
);

When(
  'the owner drills down to the finance report from the dashboard',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.clickDrillDown(/lihat rincian keuangan/i);
  },
);

When('the owner navigates back to the dashboard from the report', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.clickDrillDown(/kembali ke dashboard/i);
});

When(
  'the owner applies custom reporting dates from {string} to {string}',
  async ({ ownerPage }, from: string, to: string) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.applyCustomRange(from, to);
  },
);

Then(
  'the reporting custom date form shows error {string}',
  async ({ ownerPage }, expectedText: string) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectCustomRangeValidationError(new RegExp(expectedText, 'i'));
  },
);

When('the logged-in owner opens the dashboard finance page', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.gotoFinance();
});

Then('the owner finance report loads without errors', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.expectPageLoaded('/dashboard/finance');
});

Then(
  'the owner sees the finance breakdown and internal tax recap panels',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectFinancePanelsVisible();
  },
);

When('the logged-in owner opens the dashboard shifts page', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.gotoShifts();
});

Then('the owner shifts report loads without errors', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.expectPageLoaded('/dashboard/shifts');
});

Then(
  'the owner sees the closed shifts table or empty state',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectShiftsLoaded();
  },
);

When('the logged-in owner opens the assistant analytics page', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.gotoAssistant();
});

Then('the assistant analytics page loads without errors', async ({ ownerPage }) => {
  const dashboard = new OwnerDashboardPage(ownerPage);
  await dashboard.expectPageLoaded('/assistant');
});

Then(
  'the user sees the AI assistant KPI and analytics panels',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectAssistantPanelsVisible();
  },
);

When(
  'the logged-in owner opens the assistant analytics page with dates outside 30-day retention',
  async ({ ownerPage }) => {
    const from = formatDateOffset(-60);
    const to = formatDateOffset(-45);
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.gotoAssistant(`?period=custom&from=${from}&to=${to}`);
  },
);

Then(
  'the assistant analytics page shows the 30-day retention notice',
  async ({ ownerPage }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectInvalidRangeBanner(/data percakapan hanya disimpan 30 hari/i);
  },
);

When('the logged-in admin opens the assistant analytics page', async ({ adminPage }) => {
  const dashboard = new OwnerDashboardPage(adminPage);
  await dashboard.gotoAssistant();
});

Then(
  'the admin sees the assistant analytics page loaded without errors',
  async ({ adminPage }) => {
    const dashboard = new OwnerDashboardPage(adminPage);
    await dashboard.expectPageLoaded('/assistant');
  },
);

Then(
  'the admin sees the AI assistant KPI and analytics panels',
  async ({ adminPage }) => {
    const dashboard = new OwnerDashboardPage(adminPage);
    await dashboard.expectAssistantPanelsVisible();
  },
);

When(
  'the owner records the current paid order count on the dashboard',
  async ({ ownerPage, scenarioState }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    await dashboard.expectOverviewPanelsVisible();
    scenarioState.initialPaidOrderCount = await dashboard.getPaidOrderCount();
  },
);

Then(
  'the paid order count on the dashboard has increased by at least 1',
  async ({ ownerPage, scenarioState }) => {
    const dashboard = new OwnerDashboardPage(ownerPage);
    const initialCount = scenarioState.initialPaidOrderCount ?? 0;
    await expect
      .poll(
        async () => {
          await dashboard.gotoOverview();
          await dashboard.expectOverviewPanelsVisible();
          return dashboard.getPaidOrderCount();
        },
        { timeout: 20_000, intervals: [1_000, 2_000] },
      )
      .toBeGreaterThanOrEqual(initialCount + 1);
  },
);

When(
  'an unauthenticated client sends GET {string} on the tenant host',
  async ({ request, scenarioState }, apiPath: string) => {
    const res = await request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in cashier sends GET {string}',
  async ({ cashierPage, scenarioState }, apiPath: string) => {
    const res = await cashierPage.request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in admin sends GET {string}',
  async ({ adminPage, scenarioState }, apiPath: string) => {
    const res = await adminPage.request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in owner sends GET {string}',
  async ({ ownerPage, scenarioState }, apiPath: string) => {
    const res = await ownerPage.request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

Then(
  'the reporting API rejects the request with HTTP status {int}',
  async ({ scenarioState }, expectedStatus: number) => {
    expect(scenarioState.lastResponseStatus).toBe(expectedStatus);
  },
);

Then(
  'the reporting API responds with HTTP status {int}',
  async ({ scenarioState }, expectedStatus: number) => {
    expect(scenarioState.lastResponseStatus).toBe(expectedStatus);
  },
);
