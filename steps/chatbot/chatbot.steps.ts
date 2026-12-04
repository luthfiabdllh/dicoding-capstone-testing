import { createBdd } from 'playwright-bdd';
import { test } from '../../fixtures';
import { ChatbotWidget } from '../../pages/ChatbotWidget';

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
