import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../../fixtures';

const { When, Then } = createBdd(test);

When(
  'an unauthenticated client calls the internal AI sentiment endpoint without a token',
  async ({ apiHelper, scenarioState }) => {
    const res = await apiHelper.callSentimentWithoutValidToken(undefined);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'an unauthenticated client calls the internal AI sentiment endpoint with token {string}',
  async ({ apiHelper, scenarioState }, token: string) => {
    const res = await apiHelper.callSentimentWithoutValidToken(token);
    scenarioState.lastResponseStatus = res.status();
  },
);

When(
  'a client submits a review directly via public API for the unpaid order',
  async ({ apiHelper, scenarioState }) => {
    expect(scenarioState.orderToken).toBeTruthy();
    const res = await apiHelper.submitPublicReviewApi(scenarioState.orderToken!, {
      rating: 5,
      comment: 'Mencoba review sebelum bayar',
    });
    scenarioState.lastResponseStatus = res.status();
  },
);

Then(
  'the API rejects the request with HTTP status {int}',
  async ({ scenarioState }, expectedStatus: number) => {
    expect(scenarioState.lastResponseStatus).toBe(expectedStatus);
  },
);
