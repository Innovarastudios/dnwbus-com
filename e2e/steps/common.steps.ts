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
// Note: 'I am logged in as a parent' is defined in registration-form-navigation.steps.ts

// Common When steps
When('I click on the {string} link', async function (linkText: string) {
  await this.page.click(`a:has-text("${linkText}")`);
});

When('I wait for {int} seconds', async function (seconds: number) {
  await this.page.waitForTimeout(seconds * 1000);
});

When('I fill in {string} with {string}', async function (fieldName: string, value: string) {
  // Try multiple strategies to find and fill the field
  const fieldNameLower = fieldName.toLowerCase().replace(/\s+/g, '');
  
  // Try by name attribute
  const nameField = this.page.locator(`input[name="${fieldNameLower}"], textarea[name="${fieldNameLower}"], select[name="${fieldNameLower}"]`);
  if (await nameField.count() > 0) {
    await nameField.fill(value);
    return;
  }
  
  // Try by label
  const labelField = this.page.locator(`label:has-text("${fieldName}")`).locator('..').locator('input, textarea, select');
  if (await labelField.count() > 0) {
    await labelField.fill(value);
    return;
  }
  
  // Try by placeholder
  const placeholderField = this.page.locator(`input[placeholder="${fieldName}"], textarea[placeholder="${fieldName}"]`);
  if (await placeholderField.count() > 0) {
    await placeholderField.fill(value);
    return;
  }
  
  // Fallback: try by aria-label
  const ariaField = this.page.locator(`input[aria-label="${fieldName}"], textarea[aria-label="${fieldName}"], select[aria-label="${fieldName}"]`);
  if (await ariaField.count() > 0) {
    await ariaField.fill(value);
    return;
  }
  
  throw new Error(`Could not find field "${fieldName}"`);
});

When('I select {string} from {string}', async function (value: string, fieldName: string) {
  // Try by label first
  const labelField = this.page.locator(`label:has-text("${fieldName}")`).locator('..').locator('select');
  if (await labelField.count() > 0) {
    await labelField.selectOption({ label: value });
    return;
  }
  
  // Try by name attribute
  const nameField = this.page.locator(`select[name="${fieldName.toLowerCase().replace(/\s+/g, '')}"]`);
  if (await nameField.count() > 0) {
    await nameField.selectOption({ label: value });
    return;
  }
  
  throw new Error(`Could not find select field "${fieldName}"`);
});

When('I proceed to the next step', async function () {
  await this.page.click('button:has-text("Save and continue"), button:has-text("Next")');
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

Then('the {string} button should be disabled', async function (buttonName: string) {
  const button = this.page.locator(`button:has-text("${buttonName}")`);
  await expect(button).toBeDisabled();
});

When('I select {string} route', async function (routeName: string) {
  // Generic route selection - can be overridden in specific step files
  const routeOption = this.page.locator(`label:has-text("${routeName}") input[type="radio"], input[type="radio"][value="${routeName}"]`);
  await routeOption.click();
});

Then('the {string} field should contain {string}', async function (fieldName: string, expectedValue: string) {
  const fieldNameLower = fieldName.toLowerCase().replace(/\s+/g, '');
  
  // Try by name attribute
  const nameField = this.page.locator(`input[name="${fieldNameLower}"], textarea[name="${fieldNameLower}"]`);
  if (await nameField.count() > 0) {
    const value = await nameField.inputValue();
    expect(value).toBe(expectedValue);
    return;
  }
  
  // Try by label
  const labelField = this.page.locator(`label:has-text("${fieldName}") input, label:has-text("${fieldName}") textarea`);
  if (await labelField.count() > 0) {
    const value = await labelField.inputValue();
    expect(value).toBe(expectedValue);
    return;
  }
  
  throw new Error(`Could not find field "${fieldName}"`);
});