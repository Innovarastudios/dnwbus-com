import { expect } from '@playwright/test';
import { EmailPage } from '../page/EmailPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type NotificationData = {
  emailAddress?: string;
  registrationId?: string;
};

Given('I have completed the registration process', async function () {
  // TODO: Complete full registration flow
  console.log('TODO: Complete registration process');
});

When('I click {string} on the final step', async function (buttonText: string) {
  await this.page.click(`button:has-text("${buttonText}")`);
});

When('the registration is processed successfully', async function () {
  // Wait for processing
  await this.page.waitForTimeout(2000);
  // TODO: Verify successful processing
  console.log('TODO: Verify registration processed successfully');
});

Then<NotificationData>('an email should be sent to my registered email address within {int} minutes', async function (minutes: number) {
  const emailPage = new EmailPage(this.page, config.baseUrl);
  const timeout = minutes * 60 * 1000;
  
  // TODO: Get the registered email address
  const emailAddress = this.data.emailAddress || 'test@example.com';
  
  const emailReceived = await emailPage.waitForEmail(
    emailAddress,
    'DNW Bus Registration Confirmation',
    timeout
  );
  
  // TODO: Implement actual email checking
  console.log(`TODO: Check email sent to ${emailAddress} within ${minutes} minutes`);
  // expect(emailReceived).toBe(true);
});

Then('the email subject should be {string}', async function (expectedSubject: string) {
  // TODO: Verify email subject
  console.log(`TODO: Verify email subject is "${expectedSubject}"`);
});

Then('the email should be from {string}', async function (expectedFrom: string) {
  // TODO: Verify email sender
  console.log(`TODO: Verify email is from ${expectedFrom}`);
});

Given('I have registered {int} children for {string} route', async function (childCount: number, routeName: string) {
  // TODO: Register multiple children
  console.log(`TODO: Register ${childCount} children for ${routeName} route`);
});

When('I receive the confirmation email', async function () {
  // TODO: Wait for and retrieve email
  console.log('TODO: Retrieve confirmation email');
});

Then('the email should include:', async function (dataTable: any) {
  const expectedData = dataTable.rowsHash();
  // TODO: Verify email content
  console.log('TODO: Verify email includes:', expectedData);
  
  // Parse the expected data
  for (const [key, value] of Object.entries(expectedData)) {
    console.log(`TODO: Verify email contains ${key}: ${value}`);
  }
});