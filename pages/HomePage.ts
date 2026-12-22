import { Locator, Page } from '@playwright/test';
import { loadLocators, resolveLocator } from '../utils/locatorLoader';

const locators = loadLocators('home');

export class HomePage {
  constructor(private readonly page: Page) {}

  get categoriesHeader(): Locator {
    return resolveLocator(this.page, locators.categoriesHeader);
  }

  category(name: string): Locator {
    return resolveLocator(this.page, locators.categoryLink, { name });
  }

  async goto() {
    await this.page.goto('/');
  }
}
