import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { PlatformAdminPage } from '../../pages/PlatformAdminPage';

const { Given, When, Then } = createBdd(test);

Given(
  'the platform admin is logged into the platform console',
  async ({ platformPage }) => {
    const platform = new PlatformAdminPage(platformPage);
    await platform.gotoTenants();
  },
);

When('the platform admin opens the tenants page', async ({ platformPage }) => {
  const platform = new PlatformAdminPage(platformPage);
  await platform.gotoTenants();
});

Then('the platform admin sees the registered tenant list', async ({ platformPage }) => {
  await expect(
    platformPage.getByText(/banyu bening/i).locator('visible=true').first(),
  ).toBeVisible({ timeout: 10_000 });
});

When(
  'the platform admin opens the platform AI assistant page',
  async ({ platformPage }) => {
    const platform = new PlatformAdminPage(platformPage);
    await platform.gotoAssistant();
  },
);

Then(
  'the platform admin sees aggregated assistant usage metrics',
  async ({ platformPage }) => {
    await expect(
      platformPage.getByText(/tenant dengan asisten aktif|percakapan/i).first(),
    ).toBeVisible();
  },
);

When(
  'the platform admin opens the platform sentiment page',
  async ({ platformPage }) => {
    const platform = new PlatformAdminPage(platformPage);
    await platform.gotoSentiment();
  },
);

Then(
  'the platform admin sees the active sentiment model status and KPI summary',
  async ({ platformPage }) => {
    await expect(
      platformPage.getByText(/layanan model sentimen/i),
    ).toBeVisible();
    await expect(
      platformPage.getByText(/override rate admin/i),
    ).toBeVisible();
  },
);

Then(
  'the platform sentiment page displays aggregated tenant rows without raw customer comments',
  async ({ platformPage }) => {
    await expect(platformPage.getByText(/tanpa pii/i)).toBeVisible();
    await expect(platformPage.getByText(/ringkasan per tenant/i)).toBeVisible();
  },
);

When(
  'the platform admin opens the first tenant sentiment detail page',
  async ({ platformPage }) => {
    const platform = new PlatformAdminPage(platformPage);
    await platform.openFirstTenantSentimentDetail();
  },
);

Then(
  'the platform admin sees the tenant rating distribution and model version breakdown',
  async ({ platformPage }) => {
    await expect(
      platformPage.getByText(/distribusi rating bintang/i),
    ).toBeVisible();
    await expect(
      platformPage.getByText(/breakdown per versi model/i),
    ).toBeVisible();
  },
);

When(
  'the platform admin clicks the reload model S3 button',
  async ({ platformPage }) => {
    const platform = new PlatformAdminPage(platformPage);
    await platform.clickReloadSentimentModel();
  },
);

Then(
  'the platform admin receives feedback for the model reload request',
  async ({ platformPage }) => {
    await expect(
      platformPage
        .getByText(/berhasil dimuat ulang|gagal memuat ulang|tidak tersedia|gagal/i)
        .or(platformPage.locator('[data-sonner-toast]'))
        .first(),
    ).toBeVisible({ timeout: 25_000 });
  },
);
