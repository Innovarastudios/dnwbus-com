import { expect } from '@playwright/test';
import { AdminPortalPage } from '../page/AdminPortalPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type AdminData = {
  selectedRegistrations?: string[];
};

Given('I am logged in as an administrator', async function () {
  // TODO: Implement admin login
  console.log('TODO: Login as administrator');
});

Given('I am on the admin portal registrations page', async function () {
  const adminPage = new AdminPortalPage(this.page, config.baseUrl);
  await adminPage.gotoRegistrations();
});

Given('I view a registration with status {string}', async function (status: string) {
  // Find a registration with the given status
  const registration = this.page.locator(`tr:has(.payment-status:has-text("${status}"))`).first();
  await registration.scrollIntoViewIfNeeded();
});

When('I click the payment status toggle', async function () {
  const toggle = this.page.locator('.payment-status-toggle').first();
  await toggle.click();
});

Then('the status should change to {string}', async function (expectedStatus: string) {
  const status = this.page.locator('.payment-status').first();
  await expect(status).toContainText(expectedStatus);
});

Then('the toggle should show as active/checked', async function () {
  const toggle = this.page.locator('.payment-status-toggle').first();
  const isChecked = await toggle.isChecked();
  expect(isChecked).toBe(true);
});

Then('the toggle should show as inactive/unchecked', async function () {
  const toggle = this.page.locator('.payment-status-toggle').first();
  const isChecked = await toggle.isChecked();
  expect(isChecked).toBe(false);
});

Given('I have a registration with ID {string}', async function (registrationId: string) {
  // TODO: Create or ensure registration exists
  console.log(`TODO: Ensure registration ${registrationId} exists`);
});

When('I change its status to {string}', async function (status: string) {
  const adminPage = new AdminPortalPage(this.page, config.baseUrl);
  // TODO: Get the registration ID from context
  const registrationId = 'REG-12345'; // Placeholder
  await adminPage.togglePaymentStatus(registrationId);
});

When('I refresh the page', async function () {
  await this.page.reload();
});

Then('registration {string} should still show status {string}', async function (registrationId: string, expectedStatus: string) {
  const adminPage = new AdminPortalPage(this.page, config.baseUrl);
  const status = await adminPage.getRegistrationStatus(registrationId);
  expect(status).toBe(expectedStatus);
});

Given<AdminData>('I have selected {int} unpaid registrations', async function (count: number) {
  const adminPage = new AdminPortalPage(this.page, config.baseUrl);
  
  // Find unpaid registrations
  const unpaidRegistrations = await this.page.locator('tr:has(.payment-status:has-text("Unpaid"))').all();
  
  this.data.selectedRegistrations = [];
  for (let i = 0; i < Math.min(count, unpaidRegistrations.length); i++) {
    const regId = await unpaidRegistrations[i].getAttribute('data-registration-id') || `REG-${i}`;
    await adminPage.selectRegistration(regId);
    this.data.selectedRegistrations.push(regId);
  }
  
  if (unpaidRegistrations.length < count) {
    console.log(`WARNING: Only found ${unpaidRegistrations.length} unpaid registrations, needed ${count}`);
  }
});

When('I click {string} from the bulk actions menu', async function (action: string) {
  const adminPage = new AdminPortalPage(this.page, config.baseUrl);
  await adminPage.clickBulkAction(action);
});

Then('all {int} registrations should show status {string}', async function (count: number, expectedStatus: string) {
  // Wait for status updates
  await this.page.waitForTimeout(1000);
  
  const updatedRegistrations = await this.page.locator(`tr:has(.payment-status:has-text("${expectedStatus}"))`).count();
  expect(updatedRegistrations).toBeGreaterThanOrEqual(count);
});

Then('I should see a success message {string}', async function (expectedMessage: string) {
  const adminPage = new AdminPortalPage(this.page, config.baseUrl);
  await adminPage.waitForSuccessMessage(expectedMessage);
});