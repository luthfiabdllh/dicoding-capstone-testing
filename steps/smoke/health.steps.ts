import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';
import { env } from '../../support/env';

const { When, Then } = createBdd(test);

When('the test checks the backend and AI health endpoints', async ({
  apiHelper,
  scenarioState,
}) => {
  const backend = await apiHelper.checkBackendHealth();
  const ai = await apiHelper.checkAiHealth();
  scenarioState.lastResponseBody = { backend, ai };
});

Then('the backend database integration is up', async ({ scenarioState }) => {
  const backend = scenarioState.lastResponseBody?.backend as {
    success: boolean;
    data: { status: string; integrations?: { database?: { status: string } } };
  };
  expect(backend.success).toBe(true);
  expect(backend.data.status).toBe('ok');
  expect(backend.data.integrations?.database?.status).toBe('up');
});

Then(
  'the AI service reports chatbot enabled and sentiment model ready',
  async ({ scenarioState }) => {
    const ai = scenarioState.lastResponseBody?.ai as {
      status: string;
      chatbot_enabled?: boolean;
      sentiment_ready?: boolean;
    };
    expect(ai.status).toBe('ok');
    expect(ai.chatbot_enabled).toBe(true);
    expect(ai.sentiment_ready).toBe(true);
  },
);

When(
  'an anonymous visitor opens the public, tenant, and platform surfaces',
  async ({ page, scenarioState }) => {
    const results: Record<string, number> = {};
    for (const [key, url] of [
      ['public', `${env.publicBaseUrl}/`],
      ['tenant', `${env.tenantBaseUrl}/login`],
      ['platform', `${env.platformBaseUrl}/platform`],
    ] as const) {
      const res = await page.goto(url);
      results[key] = res?.status() ?? 0;
    }
    scenarioState.lastResponseBody = results;
  },
);

Then('each surface renders its expected entry page', async ({ scenarioState }) => {
  const results = scenarioState.lastResponseBody as Record<string, number>;
  expect(results.public).toBeLessThan(400);
  expect(results.tenant).toBeLessThan(400);
  expect(results.platform).toBeLessThan(400);
});
