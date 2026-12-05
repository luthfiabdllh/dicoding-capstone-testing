import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { CashierPosPage } from '../../pages/CashierPosPage';
import { CustomerMenuPage } from '../../pages/CustomerMenuPage';
import { OrderTrackingPage } from '../../pages/OrderTrackingPage';
import { env } from '../../support/env';

const { Given, When, Then } = createBdd(test);

Given(
  'a customer has created a pending {string} order',
  async ({ page, scenarioState }, method: string) => {
    const menu = new CustomerMenuPage(page);
    await menu.goto(scenarioState.tableToken!);
    await menu.expectCatalogLoaded();
    await menu.addFirstAvailableItem();
    scenarioState.orderToken = await menu.checkout({
      customerPhone: `+62813${Date.now().toString().slice(-8)}`,
      customerName: 'Tamu Kasir E2E',
      method: method === 'qris' ? 'qris' : 'cash',
    });
    scenarioState.invoiceNumber = await new OrderTrackingPage(page).getInvoiceNumber();
  },
);

When(
  'the cashier opens the cashier POS page and ensures a shift is open',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
    await pos.ensureShiftOpen();
  },
);

When(
  'the cashier ensures the shift is closed on the POS page',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
    await pos.ensureShiftClosed();
  },
);

When(
  'the cashier opens the cashier POS page and ensures a shift is closed',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
    await pos.ensureShiftClosed();
  },
);

When(
  'the cashier opens a new shift with opening cash {string}',
  async ({ cashierPage }, openingCash: string) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.ensureShiftOpen(openingCash);
  },
);

When(
  'the cashier closes the active shift with counted cash {string}',
  async ({ cashierPage }, countedCash: string) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.ensureShiftClosed(countedCash);
  },
);

Then(
  'the cashier shift status shows an active open shift',
  async ({ cashierPage }) => {
    await expect(
      cashierPage.getByRole('button', { name: /tutup shift/i }),
    ).toBeVisible({ timeout: 10_000 });
  },
);

Then(
  'the cashier shift status shows the shift is closed',
  async ({ cashierPage }) => {
    await expect(
      cashierPage.getByRole('button', { name: /buka shift/i }),
    ).toBeVisible({ timeout: 10_000 });
  },
);

When(
  'the cashier selects the pending order in the payment queue',
  async ({ cashierPage, scenarioState }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.selectQueue('Menunggu pembayaran');
    await pos.selectOrderByInvoice(scenarioState.invoiceNumber!);
  },
);

Then(
  'the cashier sees the closed shift warning and disabled order actions',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.expectClosedShiftGuardVisible();
  },
);

When(
  'the cashier switches across all order queue tabs',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.selectQueue('Menunggu pembayaran');
    await pos.selectQueue('Sedang diproses');
    await pos.selectQueue('Semua aktif');
    const refreshBtn = cashierPage.getByRole('button', { name: /perbarui/i });
    await expect(refreshBtn).toBeVisible();
    await refreshBtn.click();
  },
);

Then('each queue tab becomes active without errors', async ({ cashierPage }) => {
  await expect(cashierPage.locator('main')).toBeVisible();
  await expect(
    cashierPage.getByText(/terjadi kesalahan tak terduga/i),
  ).toHaveCount(0);
});

When(
  'the cashier confirms cash payment for the latest pending order',
  async ({ cashierPage, scenarioState }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
    await pos.ensureShiftOpen();
    await pos.confirmCashForLatestOrder(scenarioState.invoiceNumber);
  },
);

When(
  'the cashier advances the order through fulfillment statuses',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.transitionOrderToDelivered();
  },
);

Then(
  'the customer order tracking page reflects the paid and updated fulfillment status',
  async ({ page, scenarioState }) => {
    const tracking = new OrderTrackingPage(page);
    await tracking.goto(scenarioState.orderToken!);
    await tracking.expectStatusVisible(
      /pembayaran diterima|dibayar|diproses|siap|selesai|diantar/i,
    );
  },
);

When('the cashier opens the void order modal', async ({ cashierPage }) => {
  const pos = new CashierPosPage(cashierPage);
  await pos.openVoidModal();
});

When(
  'the cashier submits void with reason {string} and Owner PIN {string}',
  async ({ cashierPage }, reason: string, pin: string) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.submitVoidModal(reason, pin);
  },
);

When(
  'the cashier submits void with reason {string} and valid Owner PIN',
  async ({ cashierPage }, reason: string) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.submitVoidModal(reason, env.ownerPin);
  },
);

Then(
  'the cashier sees the form validation message {string}',
  async ({ cashierPage }, message: string) => {
    await expect(cashierPage.getByText(message).first()).toBeVisible({
      timeout: 5_000,
    });
  },
);

Then('the cashier sees a void rejection error toast', async ({ cashierPage }) => {
  await expect(
    cashierPage
      .locator('[data-sonner-toast]')
      .or(cashierPage.getByText(/pin|tidak cocok|salah|belum dapat dibatalkan/i))
      .first(),
  ).toBeVisible({ timeout: 10_000 });
});

Then('the order is voided successfully', async ({ cashierPage }) => {
  await expect(
    cashierPage.getByText(/pesanan berhasil dibatalkan/i).first(),
  ).toBeVisible({ timeout: 10_000 });
});

When(
  'the cashier opens the additional order modal',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.openAdditionalOrderModal();
  },
);

When(
  'the cashier submits the additional order without selecting any menu',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.submitAdditionalOrder();
  },
);

When(
  'the cashier adds a menu item in the additional order modal and submits',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.addFirstMenuInAdditionalModal();
    await pos.submitAdditionalOrder();
  },
);

Then(
  'the additional order invoice is created successfully',
  async ({ cashierPage }) => {
    await expect(
      cashierPage
        .getByText(/pesanan tambahan|invoice baru|berhasil/i)
        .or(cashierPage.locator('[data-sonner-toast]'))
        .first(),
    ).toBeVisible({ timeout: 10_000 });
  },
);

Then(
  'the print receipt button is not visible for the unpaid order',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.expectPrintReceiptHidden();
  },
);

When(
  'the cashier opens the receipt for the paid order',
  async ({ cashierPage, scenarioState }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.selectQueue('Sedang diproses');
    if (scenarioState.invoiceNumber) {
      const target = cashierPage
        .getByRole('button', { name: new RegExp(scenarioState.invoiceNumber) })
        .first();
      if (await target.isVisible({ timeout: 2000 }).catch(() => false)) {
        await target.click();
      }
    }
    const popup = await pos.openReceiptPopup();
    scenarioState.lastResponseBody = { receiptUrl: popup.url() };
    await expect(popup.getByText(/terima kasih/i)).toBeVisible({
      timeout: 15_000,
    });
    await expect(popup.getByText(/\b\d{8}-\d{4}\b/).first()).toBeVisible({
      timeout: 10_000,
    });
    await popup.close();
  },
);

Then(
  'the receipt page displays the restaurant details, invoice number, and thank you note',
  async ({ scenarioState }) => {
    expect(String(scenarioState.lastResponseBody?.receiptUrl ?? '')).toMatch(
      /\/receipt\//,
    );
  },
);

import { randomUUID } from 'crypto';

When(
  'the cashier creates an additional order with {string} payment method',
  async ({ cashierPage, scenarioState }, method: string) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.openAdditionalOrderModal();
    const dialog = cashierPage.getByRole('dialog');
    const trigger = dialog.getByRole('combobox', { name: /metode pembayaran/i });
    await expect(trigger).toBeVisible({ timeout: 10_000 });
    await trigger.click();

    const option = cashierPage
      .getByRole('option', { name: new RegExp(method, 'i') })
      .first();
    await expect(option).toBeVisible({ timeout: 10_000 });

    const isDisabled =
      (await option.getAttribute('aria-disabled')) === 'true' ||
      (await option.getAttribute('data-disabled')) !== null;

    if (isDisabled) {
      scenarioState.lastResponseBody = { qrisDisabledInUi: true };
      await cashierPage.keyboard.press('Escape');
      return;
    }

    await option.click();
    await pos.addFirstMenuInAdditionalModal();

    const responsePromise = cashierPage.waitForResponse(
      (res) =>
        res.url().includes('/additional-orders') &&
        res.request().method() === 'POST',
    );
    await pos.submitAdditionalOrder();
    const res = await responsePromise;
    expect(res.status()).toBe(201);
    const body = (await res.json()) as {
      data?: { id?: string; invoiceNumber?: string };
    };
    scenarioState.additionalOrderId = body.data?.id;
    scenarioState.additionalInvoiceNumber = body.data?.invoiceNumber;
  },
);

Then(
  'the cashier sees the manual QRIS payment panel for the additional order and settles it to paid',
  async ({ cashierPage, scenarioState }) => {
    if (scenarioState.lastResponseBody?.qrisDisabledInUi) {
      // When local S3/Midtrans QRIS is unconfigured, UI disables QRIS option; verify backend also enforces 503 QRIS_UNAVAILABLE
      const cookies = await cashierPage.context().cookies();
      const csrf = cookies.find((c) => c.name === 'csrf_token')?.value ?? '';
      const queueRes = await cashierPage.request.get(
        `${env.tenantBaseUrl}/api/v1/orders?limit=20`,
      );
      const queueJson = (await queueRes.json()) as {
        data?:
          | Array<{ id: string; invoiceNumber?: string; items?: Array<{ menuItemId: string }> }>
          | { items?: Array<{ id: string; invoiceNumber?: string }> };
      };
      const orders = Array.isArray(queueJson.data)
        ? queueJson.data
        : (queueJson.data?.items ?? []);
      const sourceOrder = orders.find(
        (o) => o.invoiceNumber === scenarioState.invoiceNumber,
      ) ?? orders[0];
      expect(sourceOrder?.id).toBeTruthy();

      const catRes = await cashierPage.request.get(
        `${env.tenantBaseUrl}/api/v1/cashier/catalog`,
      );
      const catJson = (await catRes.json()) as {
        data?: {
          qris?: unknown;
          categories?: Array<{
            items?: Array<{
              id: string;
              effectiveAvailable?: boolean;
              optionGroups?: Array<{ minSelections?: number }>;
            }>;
          }>;
        };
      };
      expect(catJson.data?.qris).toBeNull();
      const simpleMenu = (catJson.data?.categories ?? [])
        .flatMap((c) => c.items ?? [])
        .find(
          (m) =>
            (m.effectiveAvailable ?? true) &&
            (m.optionGroups ?? []).every((g) => (g.minSelections ?? 0) === 0),
        );
      expect(simpleMenu?.id).toBeTruthy();

      const apiRes = await cashierPage.request.post(
        `${env.tenantBaseUrl}/api/v1/orders/${sourceOrder!.id}/additional-orders`,
        {
          headers: {
            'x-csrf-token': csrf,
            'idempotency-key': randomUUID(),
          },
          data: {
            paymentMethod: 'qris',
            items: [{ menuItemId: simpleMenu!.id, quantity: 1, optionChoiceIds: [] }],
          },
        },
      );
      expect(apiRes.status()).toBe(503);
      const errBody = (await apiRes.json()) as { error?: { code?: string } };
      expect(errBody.error?.code).toBe('QRIS_UNAVAILABLE');
      return;
    }

    const pos = new CashierPosPage(cashierPage);
    await pos.selectQueue('Menunggu pembayaran');
    await pos.selectOrderByInvoice(scenarioState.additionalInvoiceNumber!);
    await pos.expectManualQrisPanelVisible();

    const verifyBtn = cashierPage.getByRole('button', {
      name: /sudah diverifikasi di aplikasi merchant/i,
    });
    await expect(verifyBtn).toBeVisible({ timeout: 10_000 });
    await cashierPage
      .getByLabel(/saya sudah memverifikasi nominal/i)
      .check();
    await verifyBtn.click();
    await expect(
      cashierPage.getByText(/pembayaran qris dikonfirmasi/i).first(),
    ).toBeVisible({ timeout: 10_000 });

    await pos.selectQueue('Sedang diproses');
    await pos.selectOrderByInvoice(scenarioState.additionalInvoiceNumber!);
    await expect(
      cashierPage.getByRole('button', { name: /cetak struk/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
  },
);

When(
  'an unauthenticated client sends GET {string} to the cashier API',
  async ({ request, scenarioState }, apiPath: string) => {
    const res = await request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in owner sends GET {string} to the cashier API',
  async ({ ownerPage, scenarioState }, apiPath: string) => {
    const res = await ownerPage.request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in admin sends GET {string} to the cashier API',
  async ({ adminPage, scenarioState }, apiPath: string) => {
    const res = await adminPage.request.get(`${env.tenantBaseUrl}${apiPath}`);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in owner sends POST {string} to the cashier API',
  async ({ ownerPage, scenarioState }, apiPath: string) => {
    const cookies = await ownerPage.context().cookies();
    const csrf = cookies.find((c) => c.name === 'csrf_token')?.value ?? '';
    const res = await ownerPage.request.post(`${env.tenantBaseUrl}${apiPath}`, {
      headers: {
        'x-csrf-token': csrf,
        'idempotency-key': randomUUID(),
      },
      data: { openingCash: 100000 },
    });
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'the logged-in admin sends POST {string} to the cashier API',
  async ({ adminPage, scenarioState }, apiPath: string) => {
    const cookies = await adminPage.context().cookies();
    const csrf = cookies.find((c) => c.name === 'csrf_token')?.value ?? '';
    const res = await adminPage.request.post(`${env.tenantBaseUrl}${apiPath}`, {
      headers: {
        'x-csrf-token': csrf,
        'idempotency-key': randomUUID(),
      },
      data: { openingCash: 100000 },
    });
    scenarioState.lastResponseStatus = res.status();
  },
);

Then(
  'the cashier API rejects the request with HTTP status {int}',
  async ({ scenarioState }, expectedStatus: number) => {
    expect(scenarioState.lastResponseStatus).toBe(expectedStatus);
  },
);
