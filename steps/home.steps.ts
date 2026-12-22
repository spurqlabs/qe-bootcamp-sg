import { Given, Then } from '@cucumber/cucumber';
import { expect } from '../utils/expect';
import { HomePage } from '../pages/HomePage';
import { CustomWorld } from './hooks';

Given('the user launches the Demoblaze website', async function (this: CustomWorld) {
  await new HomePage(this.page).goto();
});

Then('the page title should match the test data', async function (this: CustomWorld) {
  await expect(this.page).toHaveTitle(this.testData.title);
});

Then('the categories section should be displayed', async function (this: CustomWorld) {
  await expect(new HomePage(this.page).categoriesHeader).toBeVisible();
});

Then('all categories from the test data should be displayed', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  for (const name of this.testData.categories as string[]) {
    await expect(home.category(name)).toBeVisible();
  }
});
