import { Page, expect } from '@playwright/test';
import { env } from '../support/env';

export class OrderTrackingPage {
  constructor(readonly page: Page) {}

  async goto(orderToken: string) {
    await this.page.goto(
      `${env.tenantBaseUrl}/orders/${encodeURIComponent(orderToken)}`,
    );
    await this.page.waitForLoadState('networkidle');
  }

  async expectStatusVisible(pattern: RegExp) {
    await expect(this.page.getByText(pattern).first()).toBeVisible();
  }

  async expectReviewCtaVisible() {
    await expect(
      this.page.getByText(/bagaimana pengalaman makanmu|how was your meal/i),
    ).toBeVisible();
  }

  async expectReviewCtaHidden() {
    await expect(
      this.page.getByText(/bagaimana pengalaman makanmu|how was your meal/i),
    ).toHaveCount(0);
  }

  async clickStarOnCta(star: number) {
    await this.page.getByRole('button', { name: `${star} / 5` }).click();
    await expect(this.page).toHaveURL(/\/orders\/[^/]+\/review/);
  }
}
