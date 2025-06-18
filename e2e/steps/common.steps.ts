import { expect } from '@playwright/test';
import config from '../support/config';
import { After, Before, Given, Then, When } from './steps.base';

// Hooks
Before(async function () {
  await this.launchBrowser();
});

After(async function () {
  await this.closeBrowser();
});

// Common Given steps
Given('I am logged in as a parent', async function () {
  // TODO: Implement parent login
  console.log('TODO: Login as parent user');
  // For now, navigate to portal
  await this.page.goto(`${config.baseUrl}/portal`);
});

// Common When steps
When('I click on the {string} link', async function (linkText: string) {
  await this.page.click(`a:has-text("${linkText}")`);
});

When('I wait for {int} seconds', async function (seconds: number) {
  await this.page.waitForTimeout(seconds * 1000);
});

// Common Then steps
Then('I should see {string}', async function (text: string) {
  await expect(this.page.locator(`text="${text}"`)).toBeVisible();
});

Then('I should not see {string}', async function (text: string) {
  await expect(this.page.locator(`text="${text}"`)).not.toBeVisible();
});

Then('I should see an error message', async function () {
  const errorMessage = this.page.locator('.error-message, .error, [role="alert"]').first();
  await expect(errorMessage).toBeVisible();
});

Then('I should see a success message', async function () {
  const successMessage = this.page.locator('.success-message, .success, .alert-success').first();
  await expect(successMessage).toBeVisible();
});

Then('the page should contain {string}', async function (text: string) {
  await expect(this.page).toContainText(text);
});

Then('I should be on the {string} page', async function (pageName: string) {
  const urlPatterns: Record<string, RegExp> = {
    'login': /\/login/,
    'signup': /\/signup/,
    'dashboard': /\/dashboard/,
    'registration': /\/registration/,
    'admin': /\/admin/,
  };
  
  const pattern = urlPatterns[pageName.toLowerCase()];
  if (pattern) {
    await expect(this.page).toHaveURL(pattern);
  } else {
    throw new Error(`Unknown page name: ${pageName}`);
  }
});

// Field interaction steps
Then('the {string} field should be empty', async function (fieldName: string) {
  const field = this.page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"]`);
  const value = await field.inputValue();
  expect(value).toBe('');
});

Then('the {string} field should be required', async function (fieldName: string) {
  const field = this.page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"], select[name="${fieldName}"]`);
  const isRequired = await field.getAttribute('required');
  expect(isRequired).not.toBeNull();
});

Then('the {string} field should be disabled', async function (fieldName: string) {
  const field = this.page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"], select[name="${fieldName}"]`);
  await expect(field).toBeDisabled();
});

Then('the {string} field should be enabled', async function (fieldName: string) {
  const field = this.page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"], select[name="${fieldName}"]`);
  await expect(field).toBeEnabled();
});