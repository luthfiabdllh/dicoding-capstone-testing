import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { CashierPosPage } from '../../pages/CashierPosPage';
import { CustomerMenuPage } from '../../pages/CustomerMenuPage';
import { CustomerReviewPage } from '../../pages/CustomerReviewPage';
import { OrderTrackingPage } from '../../pages/OrderTrackingPage';
import { ReviewsDashboardPage } from '../../pages/ReviewsDashboardPage';

const { Given, When, Then } = createBdd(test);

Given(
  'a customer has a paid order ready for review',
  async ({ page, cashierPage, scenarioState }) => {
    const menu = new CustomerMenuPage(page);
    await menu.goto(scenarioState.tableToken!);
    await menu.expectCatalogLoaded();
    await menu.addFirstAvailableItem();
    scenarioState.orderToken = await menu.checkout({
      customerPhone: `+62814${Date.now().toString().slice(-8)}`,
      customerName: 'Tamu Review E2E',
      method: 'cash',
    });
    const tracking = new OrderTrackingPage(page);
    scenarioState.invoiceNumber = await tracking.getInvoiceNumber();

    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
    await pos.ensureShiftOpen();
    await pos.confirmCashForLatestOrder(scenarioState.invoiceNumber);

    await tracking.goto(scenarioState.orderToken);
  },
);

Given(
  'a customer has submitted a paid order review with comment {string}',
  async ({ page, cashierPage, scenarioState }, comment: string) => {
    const menu = new CustomerMenuPage(page);
    await menu.goto(scenarioState.tableToken!);
    await menu.expectCatalogLoaded();
    await menu.addFirstAvailableItem();
    scenarioState.orderToken = await menu.checkout({
      customerPhone: `+62815${Date.now().toString().slice(-8)}`,
      customerName: 'Tamu Sentimen E2E',
      method: 'cash',
    });
    scenarioState.invoiceNumber = await new OrderTrackingPage(page).getInvoiceNumber();

    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
    await pos.ensureShiftOpen();
    await pos.confirmCashForLatestOrder(scenarioState.invoiceNumber);

    const reviewPage = new CustomerReviewPage(page);
    await reviewPage.goto(scenarioState.orderToken);
    await reviewPage.selectRating(2);
    await reviewPage.fillComment(comment);
    await reviewPage.submit();
    await reviewPage.expectThanksVisible();
    scenarioState.lastReviewComment = comment;
  },
);

When('the customer views the order tracking page', async ({ page, scenarioState }) => {
  const tracking = new OrderTrackingPage(page);
  await tracking.goto(scenarioState.orderToken!);
});

When('the customer reloads the order tracking page', async ({ page, scenarioState }) => {
  const tracking = new OrderTrackingPage(page);
  await tracking.goto(scenarioState.orderToken!);
});

Then('the review call-to-action card is not visible', async ({ page }) => {
  const tracking = new OrderTrackingPage(page);
  await tracking.expectReviewCtaHidden();
});

Then('the review call-to-action card is visible', async ({ page }) => {
  const tracking = new OrderTrackingPage(page);
  await tracking.expectReviewCtaVisible();
});

When(
  'the customer clicks star {int} on the review call-to-action card',
  async ({ page }, star: number) => {
    const tracking = new OrderTrackingPage(page);
    await tracking.clickStarOnCta(star);
  },
);

When(
  'the customer switches review language to {string} and back to {string}',
  async ({ page }, first: string, second: string) => {
    const review = new CustomerReviewPage(page);
    await review.switchLanguage(first as 'en' | 'id');
    await review.switchLanguage(second as 'en' | 'id');
  },
);

When(
  'the customer selects tag {string} and writes comment {string}',
  async ({ page, scenarioState }, tagLabel: string, comment: string) => {
    const review = new CustomerReviewPage(page);
    await review.toggleTag(tagLabel);
    await review.fillComment(comment);
    scenarioState.lastReviewComment = comment;
  },
);

When('the customer submits the review', async ({ page }) => {
  const review = new CustomerReviewPage(page);
  await review.submit();
});

Then('the customer sees the review thank-you confirmation screen', async ({ page }) => {
  const review = new CustomerReviewPage(page);
  await review.expectThanksVisible();
});

When('the customer revisits the order review page', async ({ page, scenarioState }) => {
  const review = new CustomerReviewPage(page);
  await review.goto(scenarioState.orderToken!);
});

Then('the customer sees the already-reviewed summary screen', async ({ page }) => {
  const review = new CustomerReviewPage(page);
  await review.expectAlreadyReviewedVisible();
});

When('an admin opens the reviews dashboard', async ({ adminPage }) => {
  const dashboard = new ReviewsDashboardPage(adminPage);
  await dashboard.goto();
});

Then(
  'the review appears in the list with an AI sentiment badge',
  async ({ adminPage, scenarioState }) => {
    const dashboard = new ReviewsDashboardPage(adminPage);
    await dashboard.waitForReviewWithComment(scenarioState.lastReviewComment!);
  },
);

When(
  'the admin fixes the manual sentiment label of that review to {string}',
  async ({ adminPage, scenarioState }, label: string) => {
    const dashboard = new ReviewsDashboardPage(adminPage);
    await dashboard.openReviewAndFixLabel(
      scenarioState.lastReviewComment!,
      label as 'Positif' | 'Netral' | 'Negatif',
    );
  },
);

Then(
  'the review displays the manual sentiment override indicator',
  async ({ adminPage }) => {
    await expect(adminPage.getByText(/manual/i).first()).toBeVisible();
  },
);

When('the admin filters reviews by {string}', async ({ adminPage }, filter: string) => {
  const dashboard = new ReviewsDashboardPage(adminPage);
  await dashboard.filterBy(
    filter as 'Semua' | 'Negatif' | 'Perlu dicek' | 'Positif' | 'Netral',
  );
});

When('the admin clicks the export dataset CSV button', async ({ adminPage }) => {
  const dashboard = new ReviewsDashboardPage(adminPage);
  await dashboard.clickExportCsv();
});

Then('the reviews dashboard remains responsive without errors', async ({ adminPage }) => {
  await expect(
    adminPage.getByRole('heading', { name: /ulasan pelanggan/i }),
  ).toBeVisible();
});
