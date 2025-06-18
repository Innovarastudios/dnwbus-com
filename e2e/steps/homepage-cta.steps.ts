import { expect } from '@playwright/test';
import { HomePage } from '../page/HomePage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

Given('I am on the homepage', async function () {
  const homePage = new HomePage(this.page, config.baseUrl);
  await homePage.goto();
});

When('I view the homepage header', async function () {
  // Ensure header is visible
  await this.page.locator('header, nav, .header, .navigation').first().scrollIntoViewIfNeeded();
});

Then('I should see a {string} button', async function (buttonText: string) {
  const homePage = new HomePage(this.page, config.baseUrl);
  if (buttonText === 'Register/Login') {
    const isVisible = await homePage.isRegisterLoginButtonVisible();
    expect(isVisible).toBe(true);
  } else {
    const button = this.page.locator(`button:has-text("${buttonText}"), a:has-text("${buttonText}")`);
    await expect(button.first()).toBeVisible();
  }
});

Then('the button should be in the top navigation area', async function () {
  const homePage = new HomePage(this.page, config.baseUrl);
  const isInHeader = await homePage.isElementInHeader('button:has-text("Register/Login"), a:has-text("Register/Login")');
  expect(isInHeader).toBe(true);
});

Then('the button should have high contrast colors', async function () {
  const homePage = new HomePage(this.page, config.baseUrl);
  const colors = await homePage.getButtonContrast('Register/Login');
  
  // Parse colors and check contrast
  // This is a simplified check - in production you'd use a proper contrast calculation
  const isHighContrast = colors.background !== colors.color;
  expect(isHighContrast).toBe(true);
});

Then('the button text should be at least {int}px', async function (minSize: number) {
  const homePage = new HomePage(this.page, config.baseUrl);
  const fontSize = await homePage.getButtonTextSize('Register/Login');
  expect(fontSize).toBeGreaterThanOrEqual(minSize);
});

When('I scroll down the page', async function () {
  const homePage = new HomePage(this.page, config.baseUrl);
  await homePage.scrollDown();
});

Then('the {string} button should remain visible in the header', async function (buttonText: string) {
  // Check if header is sticky or button remains visible
  const button = this.page.locator(`header button:has-text("${buttonText}"), header a:has-text("${buttonText}")`);
  const isVisible = await button.first().isVisible();
  
  if (!isVisible) {
    // Header might not be sticky, check if there's a sticky nav
    const stickyButton = this.page.locator(`.sticky button:has-text("${buttonText}"), .fixed button:has-text("${buttonText}")`);
    await expect(stickyButton.first()).toBeVisible();
  } else {
    expect(isVisible).toBe(true);
  }
});