import { createBdd } from 'playwright-bdd';
import { expect, request as playwrightRequest } from '@playwright/test';
import { test } from '../../fixtures';
import { CashierPosPage } from '../../pages/CashierPosPage';
import { ChatbotWidget } from '../../pages/ChatbotWidget';
import { env } from '../../support/env';

const { When, Then } = createBdd(test);

When('the customer opens the AI assistant widget', async ({ page }) => {
  const widget = new ChatbotWidget(page);
  await widget.open();
});

When(
  'the customer selects the chatbot quick reply {string}',
  async ({ page }, label: string) => {
    const widget = new ChatbotWidget(page);
    await widget.clickQuickReply(label);
  },
);

When(
  'the customer sends the chatbot message {string}',
  async ({ page }, message: string) => {
    const widget = new ChatbotWidget(page);
    await widget.sendMessage(message);
  },
);

Then(
  'the AI assistant streams a response in the conversation',
  async ({ page }) => {
    const widget = new ChatbotWidget(page);
    await widget.expectAssistantReply();
  },
);

Then(
  'the chatbot displays starter quick replies and the AI disclaimer',
  async ({ page }) => {
    const widget = new ChatbotWidget(page);
    await widget.expectStarterUiVisible();
  },
);

Then(
  'the chatbot input enforces max length 500 and disables send when empty or whitespace',
  async ({ page }) => {
    const widget = new ChatbotWidget(page);
    await widget.expectInputGuardrails();
  },
);

When(
  'the customer adds a recommended menu item from the chatbot card if shown',
  async ({ page }) => {
    const widget = new ChatbotWidget(page);
    const added = await widget.addFirstMenuCardItemIfPresent();
    if (added) {
      await widget.expectCartHasAtLeastOneItem();
    }
  },
);

Then(
  'the chatbot conversation remains interactive without errors',
  async ({ page }) => {
    const widget = new ChatbotWidget(page);
    await expect(widget.messageInput).toBeVisible();
    await expect(
      page.getByText(/asisten sedang tidak tersedia/i),
    ).toHaveCount(0);
  },
);

When('the customer closes and reopens the AI assistant widget', async ({ page }) => {
  const widget = new ChatbotWidget(page);
  await widget.close();
  await widget.open();
});

When(
  'the customer reloads the QR menu page and reopens the AI assistant widget',
  async ({ page }) => {
    await page.reload({ waitUntil: 'domcontentloaded' });
    const widget = new ChatbotWidget(page);
    await widget.open();
  },
);

Then(
  'the chatbot history retains the message {string}',
  async ({ page }, message: string) => {
    const widget = new ChatbotWidget(page);
    await widget.expectMessageTextVisible(message);
  },
);

Then(
  'the customer cart reflects the chatbot menu interaction',
  async ({ page }) => {
    const widget = new ChatbotWidget(page);
    // Jika asisten menampilkan kartu menu alih-alih langsung mengubah keranjang, klik Tambah
    await widget.addFirstMenuCardItemIfPresent();
    await widget.expectCartHasAtLeastOneItem();
  },
);

When(
  'the cashier opens the cashier POS page to check complaint alerts',
  async ({ cashierPage }) => {
    const pos = new CashierPosPage(cashierPage);
    await pos.goto();
  },
);

Then(
  'the cashier sees the customer complaint alert and marks it as handled',
  async ({ cashierPage }) => {
    const alertSection = cashierPage.locator(
      'section[aria-label="Keluhan pelanggan"]',
    );
    await expect(alertSection).toBeVisible({ timeout: 20_000 });
    const handleBtn = alertSection
      .getByRole('button', { name: /tandai ditangani/i })
      .first();
    await expect(handleBtn).toBeVisible({ timeout: 10_000 });
    await handleBtn.click();
    await expect(
      cashierPage.getByText(/ditandai ditangani/i).first(),
    ).toBeVisible({ timeout: 10_000 });
  },
);

When(
  'an unauthenticated API client calls GET chatbot history for the active table',
  async ({ scenarioState }) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.publicBaseUrl,
    });
    try {
      const res = await ctx.get(
        `/api/v1/public/tables/${encodeURIComponent(scenarioState.tableToken!)}/chat/history`,
      );
      scenarioState.lastResponseStatus = res.status();
    } finally {
      await ctx.dispose();
    }
  },
);

When(
  'an unauthenticated API client calls POST chatbot messages for the active table',
  async ({ scenarioState }) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.publicBaseUrl,
    });
    try {
      const res = await ctx.post(
        `/api/v1/public/tables/${encodeURIComponent(scenarioState.tableToken!)}/chat/messages`,
        {
          data: {
            message: 'Halo',
            cart: [],
            clientMessageId: '00000000-0000-4000-8000-000000000001',
          },
        },
      );
      scenarioState.lastResponseStatus = res.status();
    } finally {
      await ctx.dispose();
    }
  },
);

When(
  'an API client creates a chatbot session for invalid table token {string}',
  async ({ scenarioState }, invalidToken: string) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.publicBaseUrl,
    });
    try {
      const res = await ctx.post(
        `/api/v1/public/tables/${encodeURIComponent(invalidToken)}/chat-sessions`,
      );
      scenarioState.lastResponseStatus = res.status();
    } finally {
      await ctx.dispose();
    }
  },
);

When(
  'an unauthenticated API client calls POST internal chatbot complaints without a service token',
  async ({ scenarioState }) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.publicBaseUrl,
    });
    try {
      const res = await ctx.post('/api/v1/internal/chatbot/complaints', {
        data: {
          category: 'lama',
          summary: 'Pesanan sangat lama',
        },
      });
      scenarioState.lastResponseStatus = res.status();
    } finally {
      await ctx.dispose();
    }
  },
);
