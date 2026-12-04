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
    this.messageList = page.locator('[aria-live="polite"]').first();
    this.closeButton = page.getByRole('button', { name: /tutup asisten|tutup/i }).first();
  }

  async open(): Promise<void> {
    if (await this.messageInput.isVisible().catch(() => false)) {
      return;
    }
    await expect(this.openButton).toBeVisible({ timeout: 15_000 });
    await this.openButton.click();
    await expect(this.messageInput).toBeVisible({ timeout: 10_000 });
  }

  async sendMessage(text: string): Promise<void> {
    await this.messageInput.fill(text);
    await expect(this.sendButton).toBeEnabled();
    await this.sendButton.click();
  }

  async clickQuickReply(label: string): Promise<void> {
    const chip = this.page.getByRole('button', { name: new RegExp(label, 'i') }).first();
    await expect(chip).toBeVisible({ timeout: 10_000 });
    await chip.click();
  }

  async expectAssistantReply(): Promise<void> {
    // Tunggu sampai streaming selesai (tombol kirim tidak lagi disabled karena busy, atau teks balasan muncul)
    await expect(this.messageList).toBeVisible({ timeout: 15_000 });
    await expect(async () => {
      const content = (await this.messageList.innerText()).trim();
      // Pastikan sudah ada lebih dari sekadar sapaan awal
      expect(content.length).toBeGreaterThan(80);
    }).toPass({ timeout: 30_000, intervals: [1_000, 2_000] });
  }
}
