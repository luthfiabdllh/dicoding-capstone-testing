import { createBdd } from 'playwright-bdd';
import { expect, request as playwrightRequest } from '@playwright/test';
import { test } from '../../fixtures';
import { env } from '../../support/env';

const { When, Then } = createBdd(test);

function baseUrlForSurface(surface: string): string {
  if (surface === 'public') return env.publicBaseUrl;
  if (surface === 'platform') return env.platformBaseUrl;
  if (surface === 'tenant') return env.tenantBaseUrl;
  throw new Error(`Unknown surface: ${surface}`);
}

When(
  'a visitor opens {string} on the {string} surface',
  async ({ page }, routePath: string, surface: string) => {
    await page.goto(`${baseUrlForSurface(surface)}${routePath}`, {
      waitUntil: 'domcontentloaded',
    });
  },
);

Then(
  'the browser redirects away from {string} on the {string} surface',
  async ({ page }, routePath: string, surface: string) => {
    const expectedHost = new URL(baseUrlForSurface(surface)).host;
    await expect(page).not.toHaveURL(new RegExp(`${routePath}(?:\\?|$)`), {
      timeout: 10_000,
    });
    expect(new URL(page.url()).host).toBe(expectedHost);
  },
);

Then(
  'the browser redirects to {string} on the {string} surface',
  async ({ page }, expectedPath: string, surface: string) => {
    const expectedHost = new URL(baseUrlForSurface(surface)).host;
    await expect(page).toHaveURL(new RegExp(expectedPath), {
      timeout: 10_000,
    });
    expect(new URL(page.url()).host).toBe(expectedHost);
  },
);

Then(
  'the platform admin console is not accessible on the tenant host',
  async ({ page }) => {
    await expect(
      page.getByRole('navigation', { name: 'Platform Admin' }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: /^platform admin$/i }),
    ).toHaveCount(0);
  },
);

Then(
  'the staff user sees the password changed confirmation banner',
  async ({ page }) => {
    await expect(
      page.getByText(/kata sandi berhasil diubah\. silakan masuk kembali\./i),
    ).toBeVisible({ timeout: 10_000 });
  },
);

When(
  'an unauthenticated API client calls GET {string} on the tenant host',
  async ({ scenarioState }, apiPath: string) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.tenantBaseUrl,
    });
    try {
      const res = await ctx.get(apiPath);
      scenarioState.lastResponseStatus = res.status();
    } finally {
      await ctx.dispose();
    }
  },
);

When(
  'an unauthenticated API client calls POST {string} on the tenant host',
  async ({ scenarioState }, apiPath: string) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.tenantBaseUrl,
    });
    try {
      const csrfRes = await ctx.get('/api/v1/auth/csrf');
      const csrfJson = (await csrfRes.json()) as {
        data: { csrfToken: string };
      };
      const res = await ctx.post(apiPath, {
        headers: { 'x-csrf-token': csrfJson.data.csrfToken },
      });
      scenarioState.lastResponseStatus = res.status();
    } finally {
      await ctx.dispose();
    }
  },
);

When(
  'an authenticated API client calls logout without a CSRF token',
  async ({ scenarioState }) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.tenantBaseUrl,
    });
    try {
      const csrfRes = await ctx.get('/api/v1/auth/csrf');
      expect(csrfRes.ok()).toBeTruthy();
      const csrfJson = (await csrfRes.json()) as {
        data: { csrfToken: string };
      };

      const loginRes = await ctx.post('/api/v1/auth/login', {
        headers: { 'x-csrf-token': csrfJson.data.csrfToken },
        data: {
          email: env.cashierEmail,
          password: env.cashierPassword,
        },
      });
      expect(loginRes.status()).toBe(201);

      // Call logout intentionally WITHOUT x-csrf-token header
      const logoutRes = await ctx.post('/api/v1/auth/logout');
      scenarioState.lastResponseStatus = logoutRes.status();
    } finally {
      await ctx.dispose();
    }
  },
);

When(
  'an API client rotates its refresh token and replays the old refresh token',
  async ({ scenarioState }) => {
    const ctx = await playwrightRequest.newContext({
      baseURL: env.tenantBaseUrl,
    });
    try {
      const csrfRes = await ctx.get('/api/v1/auth/csrf');
      expect(csrfRes.ok()).toBeTruthy();
      const csrfJson = (await csrfRes.json()) as {
        data: { csrfToken: string };
      };
      const csrfToken = csrfJson.data.csrfToken;

      const loginRes = await ctx.post('/api/v1/auth/login', {
        headers: { 'x-csrf-token': csrfToken },
        data: {
          email: env.cashierEmail,
          password: env.cashierPassword,
        },
      });
      expect(loginRes.status()).toBe(201);

      // Snapshot storage state (captures original refresh_token #1)
      const originalState = await ctx.storageState();
      const oldRefreshCookie = originalState.cookies.find(
        (c) => c.name === 'refresh_token',
      );
      const csrfCookie = originalState.cookies.find(
        (c) => c.name === 'csrf_token',
      );
      expect(oldRefreshCookie?.value).toBeTruthy();

      // Rotate refresh token once (#1 -> #2)
      const firstRefresh = await ctx.post('/api/v1/auth/refresh', {
        headers: { 'x-csrf-token': csrfToken },
      });
      expect(firstRefresh.status()).toBe(201);

      // Replay the OLD refresh_token #1 using a fresh context without the rotated cookie
      const replayCtx = await playwrightRequest.newContext({
        baseURL: env.tenantBaseUrl,
      });
      try {
        const cookieHeader = [
          `refresh_token=${oldRefreshCookie!.value}`,
          csrfCookie ? `csrf_token=${csrfCookie.value}` : '',
        ]
          .filter(Boolean)
          .join('; ');
        const replayRes = await replayCtx.post('/api/v1/auth/refresh', {
          headers: {
            'x-csrf-token': csrfToken,
            Cookie: cookieHeader,
          },
        });
        scenarioState.lastResponseStatus = replayRes.status();
      } finally {
        await replayCtx.dispose();
      }
    } finally {
      await ctx.dispose();
    }
  },
);
