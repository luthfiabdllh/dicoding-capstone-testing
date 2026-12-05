import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { CustomerMenuPage } from '../../pages/CustomerMenuPage';
import { OrderTrackingPage } from '../../pages/OrderTrackingPage';
import { env } from '../../support/env';

const { Given, When, Then } = createBdd(test);

let tableTokenCursor = 0;

async function resolveTableToken(adminPage: import('@playwright/test').Page): Promise<string> {
  if (env.seededTableToken) {
    const tokens = env.seededTableToken
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const chosen = tokens[tableTokenCursor % tokens.length];
    tableTokenCursor += 1;
    return chosen;
  }

  await adminPage.goto(`${env.tenantBaseUrl}/settings/tables`, {
    waitUntil: 'domcontentloaded',
  });
  const menuLink = adminPage.locator('a[href*="/menu/"]').first();
  if (await menuLink.isVisible({ timeout: 5000 }).catch(() => false)) {
    const href = await menuLink.getAttribute('href');
    const match = /\/menu\/([^/?#]+)/.exec(href ?? '');
    if (match?.[1]) return match[1];
  }
  throw new Error(
    'SEEDED_TABLE_TOKEN kosong dan link /menu/<token> tidak ditemukan di /settings/tables.',
  );
}

Given(
  'an active table QR token is available',
  async ({ adminPage, scenarioState }) => {
    scenarioState.tableToken = await resolveTableToken(adminPage);
  },
);

When('the customer opens the QR menu page', async ({ page, scenarioState }) => {
  const menu = new CustomerMenuPage(page);
  await menu.goto(scenarioState.tableToken!);
});

When(
  'the customer opens the QR menu page with token {string}',
  async ({ page }, token: string) => {
    const menu = new CustomerMenuPage(page);
    await menu.goto(token);
  },
);

When(
  'the customer opens the order tracking page with token {string}',
  async ({ page }, token: string) => {
    const tracking = new OrderTrackingPage(page);
    await tracking.goto(token);
  },
);

Then(
  'the customer sees the restaurant catalog and available items',
  async ({ page }) => {
    const menu = new CustomerMenuPage(page);
    await menu.expectCatalogLoaded();
  },
);

When(
  'the customer adds an available menu item to the cart',
  async ({ page }) => {
    const menu = new CustomerMenuPage(page);
    await menu.addFirstAvailableItem();
  },
);

When(
  'the customer completes checkout with {string} payment',
  async ({ page, scenarioState }, method: string) => {
    const menu = new CustomerMenuPage(page);
    scenarioState.orderToken = await menu.checkout({
      customerPhone: `+62812${Date.now().toString().slice(-8)}`,
      customerName: 'Pelanggan E2E',
      method: method === 'qris' ? 'qris' : 'cash',
    });
  },
);

When(
  'the customer completes cash checkout without a name using local phone format',
  async ({ page, scenarioState }) => {
    const menu = new CustomerMenuPage(page);
    scenarioState.orderToken = await menu.checkout({
      customerPhone: `0812${Date.now().toString().slice(-8)}`,
      customerName: '',
      method: 'cash',
    });
  },
);

When(
  'the customer attempts cash checkout with phone {string}',
  async ({ page }, phone: string) => {
    const menu = new CustomerMenuPage(page);
    await menu.submitCheckoutForm({
      customerPhone: phone,
      customerName: 'Pelanggan E2E',
      method: 'cash',
    });
  },
);

Then(
  'the customer sees the checkout validation message {string}',
  async ({ page }, message: string) => {
    await expect(
      page.getByText(message).locator('visible=true').first(),
    ).toBeVisible({ timeout: 10_000 });
  },
);

When(
  'the customer clicks refresh status on the order tracking page',
  async ({ page }) => {
    const refreshBtn = page
      .getByRole('button', { name: /perbarui sekarang/i })
      .first();
    if (await refreshBtn.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await refreshBtn.click();
    }
  },
);

Then(
  'the customer is redirected to the order tracking page with pending cash instructions',
  async ({ page }) => {
    const tracking = new OrderTrackingPage(page);
    await tracking.expectStatusVisible(/bayar tunai ke kasir|menunggu pembayaran/i);
  },
);

When(
  'the customer selects the menu category {string}',
  async ({ page }, category: string) => {
    const menu = new CustomerMenuPage(page);
    await menu.selectCategory(category);
  },
);

When(
  'the customer searches the menu for {string}',
  async ({ page }, keyword: string) => {
    const menu = new CustomerMenuPage(page);
    await menu.searchMenu(keyword);
  },
);

Then('the menu list displays {string}', async ({ page }, itemName: string) => {
  await expect(
    page.getByRole('heading', { name: new RegExp(itemName, 'i') }).first(),
  ).toBeVisible({ timeout: 10_000 });
});

Then('the menu search displays an empty state', async ({ page }) => {
  await expect(
    page.getByText(/tidak ada menu|tidak ditemukan|belum ada/i).first(),
  ).toBeVisible({ timeout: 10_000 });
});

When('the customer increments the cart item quantity', async ({ page }) => {
  const menu = new CustomerMenuPage(page);
  await menu.incrementFirstCartItem();
});

When('the customer decrements the cart item quantity', async ({ page }) => {
  const menu = new CustomerMenuPage(page);
  await menu.decrementFirstCartItem();
});

When('the customer removes the item from the cart', async ({ page }) => {
  const menu = new CustomerMenuPage(page);
  await menu.removeFirstCartItem();
});

Then('the cart shows quantity {string}', async ({ page }, qty: string) => {
  await expect(
    page.locator('aside').getByRole('status').first(),
  ).toHaveText(qty, { timeout: 10_000 });
});

Then('the cart becomes empty', async ({ page }) => {
  const menu = new CustomerMenuPage(page);
  await menu.expectCartEmpty();
});

Then('the customer sees co-purchase menu recommendations', async ({ page }) => {
  const menu = new CustomerMenuPage(page);
  await menu.expectRecommendationVisible();
});

Then('the customer sees a table not found error state', async ({ page }) => {
  await expect(
    page
      .getByText(
        /qr meja tidak dapat digunakan|meja tidak ditemukan|tidak berlaku|gagal memuat/i,
      )
      .first(),
  ).toBeVisible({ timeout: 10_000 });
});

Then('the customer sees an order not found error state', async ({ page }) => {
  await expect(
    page
      .getByText(/pesanan tidak ditemukan|tidak ditemukan|gagal memuat|tidak berlaku/i)
      .first(),
  ).toBeVisible({ timeout: 10_000 });
});
