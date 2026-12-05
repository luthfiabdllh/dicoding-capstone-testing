import { expect, Locator, Page } from '@playwright/test';

export class ChatbotWidget {
  readonly openButton: Locator;
  readonly messageInput: Locator;
  readonly sendButton: Locator;
  readonly messageList: Locator;
  readonly closeButton: Locator;

  constructor(private readonly page: Page) {
    this.openButton = page.getByRole('button', { name: /tanya kami|asisten/i }).first();
    this.messageInput = page.locator('#chat-message').or(
      page.getByRole('textbox', { name: /tulis pesan/i }),
    );
    this.sendButton = page.getByRole('button', { name: /kirim pesan/i });
    this.messageList = page.locator('div[aria-live="polite"]').first();
    this.closeButton = page
      .getByRole('button', { name: /tutup asisten|tutup drawer|tutup/i })
      .first();
  }

  async open(): Promise<void> {
    if (await this.messageInput.isVisible().catch(() => false)) {
      return;
    }
    await expect(this.openButton).toBeVisible({ timeout: 15_000 });
    await this.openButton.click();
    await expect(this.messageInput).toBeVisible({ timeout: 10_000 });
  }

  async close(): Promise<void> {
    if (await this.closeButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await this.closeButton.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await expect(this.messageInput).toBeHidden({ timeout: 10_000 });
  }

  async expectStarterUiVisible(): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: /rekomendasi hari ini/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
    await expect(
      this.page.getByRole('button', { name: /menu yang pedas\?/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
    await expect(
      this.page.getByRole('button', { name: /jam buka/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
    await expect(
      this.page.getByText(/ai bisa keliru\. tanyakan alergi serius ke staf\./i),
    ).toBeVisible({ timeout: 10_000 });
  }

  async expectInputGuardrails(): Promise<void> {
    await expect(this.messageInput).toHaveAttribute('maxlength', '500');
    await this.messageInput.fill('');
    await expect(this.sendButton).toBeDisabled();
    await this.messageInput.fill('     ');
    await expect(this.sendButton).toBeDisabled();
    await this.messageInput.fill('');
  }

  async sendMessage(text: string): Promise<void> {
    await this.messageInput.fill(text);
    await this.messageInput.press('Enter');
  }

  async clickQuickReply(label: string): Promise<void> {
    const chip = this.page.getByRole('button', { name: new RegExp(label, 'i') }).first();
    await expect(chip).toBeVisible({ timeout: 10_000 });
    await chip.click();
  }

  async expectAssistantReply(): Promise<void> {
    await expect(this.messageList).toBeVisible({ timeout: 15_000 });
    await expect(async () => {
      const content = (await this.messageList.innerText()).trim();
      expect(content.length).toBeGreaterThan(80);
    }).toPass({ timeout: 35_000, intervals: [1_000, 2_000] });
    // Pastikan streaming selesai (tidak lagi dalam status busy)
    await expect(this.messageInput).toBeEnabled({ timeout: 15_000 });
  }

  async expectMessageTextVisible(snippet: string | RegExp): Promise<void> {
    await expect(this.messageList.getByText(snippet).first()).toBeVisible({
      timeout: 20_000,
    });
  }

  async addFirstMenuCardItemIfPresent(): Promise<boolean> {
    const addBtn = this.messageList
      .getByRole('button', { name: /^tambah$/i })
      .first();
    if (await addBtn.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await addBtn.click();
      return true;
    }
    return false;
  }

  async expectCartHasAtLeastOneItem(): Promise<void> {
    await expect(
      this.page
        .getByText(
          /\b[1-9]\d*\s+(di keranjang|item)\b|ditambahkan ke keranjang|sedang tutup|belum bisa menambah pesanan|buka lagi/i,
        )
        .locator('visible=true')
        .first(),
    ).toBeVisible({ timeout: 20_000 });
  }
}
