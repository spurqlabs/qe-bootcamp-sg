import { When, Then } from '@cucumber/cucumber';
import { expect } from '../utils/expect';
import { ContactPage } from '../pages/ContactPage';
import { CustomWorld } from './hooks';

When('the user opens the Contact dialog', async function (this: CustomWorld) {
  await new ContactPage(this.page).openDialog();
});

Then('the New message dialog should be displayed', async function (this: CustomWorld) {
  const contact = new ContactPage(this.page);
  await expect(contact.dialogTitle).toHaveText(this.testData.dialogTitle);
  await expect(contact.emailInput).toBeVisible();
  await expect(contact.nameInput).toBeVisible();
  await expect(contact.messageInput).toBeVisible();
  await expect(contact.sendButton).toBeEnabled();
  await expect(contact.closeButton).toBeEnabled();
});

When('the user enters the contact details from the test data', async function (this: CustomWorld) {
  const { email, name, message } = this.testData;
  await new ContactPage(this.page).fillDetails({ email, name, message });
});

Then('each contact field should contain the value entered', async function (this: CustomWorld) {
  const contact = new ContactPage(this.page);
  await expect(contact.emailInput).toHaveValue(this.testData.email);
  await expect(contact.nameInput).toHaveValue(this.testData.name);
  await expect(contact.messageInput).toHaveValue(this.testData.message);
});

When('the user sends the message', async function (this: CustomWorld) {
  this.alertText = await new ContactPage(this.page).sendMessage();
});

Then('the confirmation message should match the test data', async function (this: CustomWorld) {
  expect(this.alertText).toBe(this.testData.confirmation);
});

Then('the Contact dialog should be closed', async function (this: CustomWorld) {
  await expect(new ContactPage(this.page).dialog).toBeHidden();
});
