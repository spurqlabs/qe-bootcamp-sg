import { Locator, Page } from '@playwright/test';
import { loadLocators, resolveLocator } from '../utils/locatorLoader';

const locators = loadLocators('contact');

export class ContactPage {
  constructor(private readonly page: Page) {}

  get contactLink(): Locator {
    return resolveLocator(this.page, locators.contactLink);
  }

  get dialog(): Locator {
    return resolveLocator(this.page, locators.dialog);
  }

  get dialogTitle(): Locator {
    return resolveLocator(this.page, locators.dialogTitle);
  }

  get emailInput(): Locator {
    return resolveLocator(this.page, locators.emailInput);
  }

  get nameInput(): Locator {
    return resolveLocator(this.page, locators.nameInput);
  }

  get messageInput(): Locator {
    return resolveLocator(this.page, locators.messageInput);
  }

  get sendButton(): Locator {
    return resolveLocator(this.page, locators.sendButton);
  }

  get closeButton(): Locator {
    return resolveLocator(this.page, locators.closeButton);
  }

  async openDialog() {
    await this.contactLink.click();
  }

  async fillDetails(details: { email: string; name: string; message: string }) {
    await this.emailInput.fill(details.email);
    await this.nameInput.fill(details.name);
    await this.messageInput.fill(details.message);
  }

  /** Clicks "Send message" and returns the text of the browser alert the site shows as confirmation. */
  async sendMessage(): Promise<string> {
    // Register before the click: the alert blocks the page until it is accepted.
    const alertText = new Promise<string>((resolve) => {
      this.page.once('dialog', async (dialog) => {
        const text = dialog.message();
        await dialog.accept();
        resolve(text);
      });
    });
    await this.sendButton.click();
    return alertText;
  }
}
