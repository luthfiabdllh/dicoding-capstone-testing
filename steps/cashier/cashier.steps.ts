import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import { CashierPosPage } from '../../pages/CashierPosPage';
import { CustomerMenuPage } from '../../pages/CustomerMenuPage';
import { OrderTrackingPage } from '../../pages/OrderTrackingPage';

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
    await tracking.expectStatusVisible(/dibayar|diproses|siap|selesai|diantar/i);
  },
);
