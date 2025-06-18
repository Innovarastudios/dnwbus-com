import { expect } from '@playwright/test';
import { SignupPage } from '../page/SignupPage';
import { LoginPage } from '../page/LoginPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type AccountData = {
  email?: string;
  password?: string;
};

Given('I am on the signup page', async function () {
  const signupPage = new SignupPage(this.page, config.baseUrl);
  await signupPage.goto();
});

When<AccountData>('I fill in {string} with {string}', async function (fieldName: string, value: string) {
  // Map field names to actual input names
  const fieldMap: Record<string, string> = {
    'Email': 'email',
    'Password': 'password',
    'Confirm Password': 'confirmPassword',
  };

  const inputName = fieldMap[fieldName] || fieldName.toLowerCase().replace(/\s+/g, '');
  await this.page.fill(`input[name="${inputName}"]`, value);

  // Store data for later use
  if (fieldName === 'Email') this.data.email = value;
  if (fieldName === 'Password') this.data.password = value;
});

Then('the {string} button should be enabled', async function (buttonName: string) {
  const signupPage = new SignupPage(this.page, config.baseUrl);
  if (buttonName === 'Register') {
    const isEnabled = await signupPage.isRegisterButtonEnabled();
    expect(isEnabled).toBe(true);
  } else {
    const button = this.page.locator(`button:has-text("${buttonName}")`);
    await expect(button).toBeEnabled();
  }
});

Then('the {string} button should be disabled', async function (buttonName: string) {
  const signupPage = new SignupPage(this.page, config.baseUrl);
  if (buttonName === 'Register') {
    const isEnabled = await signupPage.isRegisterButtonEnabled();
    expect(isEnabled).toBe(false);
  } else {
    const button = this.page.locator(`button:has-text("${buttonName}")`);
    await expect(button).toBeDisabled();
  }
});

When('I click on the {string} button', async function (buttonName: string) {
  await this.page.click(`button:has-text("${buttonName}")`);
});

Then('I should not remain on the signup page', async function () {
  // Wait for navigation
  await this.page.waitForTimeout(1000);
  const signupPage = new SignupPage(this.page, config.baseUrl);
  const isOnSignupPage = await signupPage.isOnSignupPage();
  expect(isOnSignupPage).toBe(false);
});

Then('I should see {string}', async function (text: string) {
  await expect(this.page.locator(`text="${text}"`)).toBeVisible();
});

Given<AccountData>('I have successfully registered with email {string} and password {string}', async function (email: string, password: string) {
  // TODO: This would typically create a user via API or database seeding
  // For now, we'll mark it as pending
  this.data.email = email;
  this.data.password = password;
  console.log('TODO: Implement user creation for testing');
});

When('I am on the login page', async function () {
  const loginPage = new LoginPage(this.page, config.baseUrl);
  await loginPage.goto();
});

Then('I should be logged in', async function () {
  const loginPage = new LoginPage(this.page, config.baseUrl);
  const isLoggedIn = await loginPage.isLoggedIn();
  expect(isLoggedIn).toBe(true);
});

Then('I should see the parent portal dashboard', async function () {
  await expect(this.page).toHaveURL(/.*\/portal\/dashboard/);
  // Or check for specific dashboard elements
  await expect(this.page.locator('h1:has-text("Dashboard")')).toBeVisible();
});

Given('a user exists with email {string}', async function (email: string) {
  // TODO: This would typically create a user via API or database seeding
  console.log(`TODO: Create user with email ${email}`);
});

Then('I should remain on the signup page', async function () {
  const signupPage = new SignupPage(this.page, config.baseUrl);
  const isOnSignupPage = await signupPage.isOnSignupPage();
  expect(isOnSignupPage).toBe(true);
});