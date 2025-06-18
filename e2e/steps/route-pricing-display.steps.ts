import { expect } from '@playwright/test';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

Given('I am on the route selection step of registration', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
  // TODO: Navigate to route selection step
  console.log('TODO: Navigate to route selection step');
});

When('I view the available routes', async function () {
  // Routes should be visible on the page
  await this.page.waitForSelector('.route-option, .route-list');
});

Then('I should see {string} with price {string}', async function (routeName: string, price: string) {
  const routeElement = this.page.locator(`.route-option:has-text("${routeName}")`);
  await expect(routeElement).toContainText(price);
});

When('I select {string} route', async function (routeName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute(routeName);
});

Then('the registration summary should show {string} as the base price', async function (expectedPrice: string) {
  const summaryPrice = this.page.locator('.registration-summary .base-price, .summary .route-price');
  await expect(summaryPrice).toContainText(expectedPrice);
});

When('I change selection to {string} route', async function (routeName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute(routeName);
});

Then('the registration summary should update to show {string} as the base price', async function (expectedPrice: string) {
  // Wait for price update
  await this.page.waitForTimeout(500);
  const summaryPrice = this.page.locator('.registration-summary .base-price, .summary .route-price');
  await expect(summaryPrice).toContainText(expectedPrice);
});

Given('I am registering {int} children', async function (childCount: number) {
  // TODO: Add multiple children to registration
  console.log(`TODO: Add ${childCount} children to registration`);
});

When('I select {string} route for both children', async function (routeName: string) {
  // TODO: Select route for multiple children
  console.log(`TODO: Select ${routeName} route for both children`);
});

Then('the total price should display as {string}', async function (expectedTotal: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const totalText = await registrationPage.getTotalPrice();
  expect(totalText).toContain(expectedTotal);
});

Then('the breakdown should show:', async function (dataTable: any) {
  const expectedBreakdown = dataTable.rows();
  
  for (const [description, price] of expectedBreakdown) {
    const lineItem = this.page.locator(`.price-breakdown:has-text("${description}")`);
    await expect(lineItem).toContainText(price);
  }
});