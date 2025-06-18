import { expect } from '@playwright/test';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type PricingData = {
  routeType?: 'round-trip' | 'one-way';
  basePrice?: number;
  childrenCount?: number;
};

Given('I have selected a route with door-to-door availability', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
  await registrationPage.selectRoute('BCM North');
});

Given<PricingData>('I have selected {string} route with base price ${int}', async function (routeName: string, basePrice: number) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute(routeName);
  this.data.basePrice = basePrice;
});

Given<PricingData>('I have {int} children registered', async function (count: number) {
  // TODO: Add multiple children to registration
  this.data.childrenCount = count;
  console.log(`TODO: Add ${count} children to registration`);
});

When('I select door-to-door service for both children', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.checkDoorToDoorService();
  // TODO: Select door-to-door for multiple children
});

When('I select door-to-door service for all children', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.checkDoorToDoorService();
  // TODO: Select door-to-door for all children
});

Then<PricingData>('the total should be ${int}', async function (expectedTotal: number) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const totalText = await registrationPage.getTotalPrice();
  const total = parseInt(totalText.replace(/[^0-9]/g, ''));
  expect(total).toBe(expectedTotal);
});

Given<PricingData>('I have selected a round-trip route', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute('BCM North'); // Round-trip route
  this.data.routeType = 'round-trip';
});

Given<PricingData>('I have selected a one-way route', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute('One-way AM'); // One-way route
  this.data.routeType = 'one-way';
});

When('I select door-to-door service for {int} child', async function (count: number) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.checkDoorToDoorService();
  // TODO: Handle single child selection
});

When('I select door-to-door service for {int} children', async function (count: number) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.checkDoorToDoorService();
  // TODO: Handle multiple children selection
});

Then('the door-to-door fee should be ${int}', async function (expectedFee: number) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const feeText = await registrationPage.getDoorToDoorFee();
  const fee = parseInt(feeText.replace(/[^0-9]/g, ''));
  expect(fee).toBe(expectedFee);
});

Then('I should see the family fee of ${int} charged once', async function (familyFee: number) {
  const feeElement = this.page.locator(`.family-fee:has-text("$${familyFee}")`);
  await expect(feeElement).toBeVisible();
  const count = await feeElement.count();
  expect(count).toBe(1);
});

Then('I should see additional child fees of ${int} for {int} children', async function (childFee: number, childCount: number) {
  const feeElements = await this.page.locator(`.additional-child-fee:has-text("$${childFee}")`).count();
  expect(feeElements).toBe(childCount);
});

Then('the door-to-door total should be ${int}', async function (expectedTotal: number) {
  const totalElement = this.page.locator('.door-to-door-total');
  const totalText = await totalElement.textContent() || '';
  const total = parseInt(totalText.replace(/[^0-9]/g, ''));
  expect(total).toBe(expectedTotal);
});