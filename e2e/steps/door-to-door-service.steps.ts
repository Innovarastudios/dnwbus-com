import { expect } from '@playwright/test';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type DoorToDoorData = {
  selectedRoute?: string;
  doorToDoorAddress?: string;
  specialInstructions?: string;
};

Given('I am on the route selection step', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  
  // First make sure we're on the registration form
  const currentUrl = this.page.url();
  if (!currentUrl.includes('/portal/registration')) {
    await registrationPage.goto();
  }
  
  // We need to fill in student info to see route selection
  // Since routes are part of the Student Information step
  const currentStep = await registrationPage.getCurrentStep();
  if (!currentStep.includes('Student Information')) {
    // Navigate to Student Information step if not already there
    if (currentStep.includes('Parent Information')) {
      await registrationPage.clickNextButton();
      await this.page.waitForTimeout(500);
    }
  }
  
  // Fill basic student info to enable route selection
  const nameField = await this.page.locator('label:has-text("Name")').locator('..').locator('input').first();
  if (await nameField.inputValue() === '') {
    await nameField.fill('Test Student');
  }
});

When<DoorToDoorData>('I select {string} route', async function (routeName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute(routeName);
  this.data.selectedRoute = routeName;
});

Then('I should see a {string} checkbox', async function (checkboxLabel: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (checkboxLabel === 'Door-to-Door Service') {
    const isVisible = await registrationPage.isDoorToDoorCheckboxVisible();
    expect(isVisible).toBe(true);
  } else {
    const checkbox = this.page.locator(`label:has-text("${checkboxLabel}")`);
    await expect(checkbox).toBeVisible();
  }
});

Then('I should not see a {string} checkbox', async function (checkboxLabel: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (checkboxLabel === 'Door-to-Door Service') {
    const isVisible = await registrationPage.isDoorToDoorCheckboxVisible();
    expect(isVisible).toBe(false);
  } else {
    const checkbox = this.page.locator(`label:has-text("${checkboxLabel}")`);
    await expect(checkbox).not.toBeVisible();
  }
});

Given('I have selected {string} route', async function (routeName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.selectRoute(routeName);
});

When('I check the {string} checkbox', async function (checkboxLabel: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (checkboxLabel === 'Door-to-Door Service') {
    await registrationPage.checkDoorToDoorService();
  } else {
    await this.page.check(`label:has-text("${checkboxLabel}") input[type="checkbox"]`);
  }
});

When('I uncheck the {string} checkbox', async function (checkboxLabel: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (checkboxLabel === 'Door-to-Door Service') {
    await registrationPage.uncheckDoorToDoorService();
  } else {
    await this.page.uncheck(`label:has-text("${checkboxLabel}") input[type="checkbox"]`);
  }
});

Then('I should see the {string} field', async function (fieldName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (fieldName === 'Home Address') {
    const isVisible = await registrationPage.isHomeAddressFieldVisible();
    expect(isVisible).toBe(true);
  } else if (fieldName === 'Special Instructions') {
    const isVisible = await registrationPage.isSpecialInstructionsFieldVisible();
    expect(isVisible).toBe(true);
  } else {
    await expect(this.page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"]`)).toBeVisible();
  }
});

Then('I should not see the {string} field', async function (fieldName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (fieldName === 'Home Address') {
    const isVisible = await registrationPage.isHomeAddressFieldVisible();
    expect(isVisible).toBe(false);
  } else if (fieldName === 'Special Instructions') {
    const isVisible = await registrationPage.isSpecialInstructionsFieldVisible();
    expect(isVisible).toBe(false);
  } else {
    await expect(this.page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"]`)).not.toBeVisible();
  }
});


When('I proceed to the next step', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.clickNextButton();
});

When('I complete the registration', async function () {
  // TODO: Complete all remaining steps
  console.log('TODO: Complete registration flow');
});

Then('the door-to-door service selection should be saved in the database', async function () {
  // TODO: Verify database save - this would typically be done via API
  console.log('TODO: Verify door-to-door selection saved to database');
});

Then<DoorToDoorData>('the home address should be saved as {string}', async function (expectedAddress: string) {
  // TODO: Verify database save - this would typically be done via API
  expect(this.data.doorToDoorAddress).toBe(expectedAddress);
  console.log('TODO: Verify address saved to database');
});

Then('the {string} field should be visible immediately', async function (fieldName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (fieldName === 'Home Address') {
    const isVisible = await registrationPage.isHomeAddressFieldVisible();
    expect(isVisible).toBe(true);
  }
});

Then('the {string} field should be marked as required', async function (fieldName: string) {
  const field = this.page.locator(`input[name="homeAddress"], input[name="${fieldName}"]`);
  const isRequired = await field.getAttribute('required');
  expect(isRequired).not.toBeNull();
});

Given('I have checked the {string} checkbox', async function (checkboxLabel: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (checkboxLabel === 'Door-to-Door Service') {
    await registrationPage.checkDoorToDoorService();
  }
});

When('I try to proceed without filling in {string}', async function (fieldName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  // Clear the field to ensure it's empty
  if (fieldName === 'Home Address') {
    await registrationPage.fillHomeAddress('');
  }
  // Try to proceed
  await registrationPage.clickNextButton();
});

Then('I should remain on the current step', async function () {
  // Verify we haven't navigated away
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const currentStep = await registrationPage.getCurrentStep();
  expect(currentStep.toLowerCase()).toContain('route');
});

When('I navigate back to the route selection step', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.clickBackButton();
});

Then('the {string} checkbox should be checked', async function (checkboxLabel: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (checkboxLabel === 'Door-to-Door Service') {
    const isChecked = await registrationPage.isDoorToDoorChecked();
    expect(isChecked).toBe(true);
  }
});

Then<DoorToDoorData>('the {string} field should contain {string}', async function (fieldName: string, expectedValue: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (fieldName === 'Home Address') {
    const value = await registrationPage.getFieldValue('homeAddress');
    expect(value).toBe(expectedValue);
  } else if (fieldName === 'Special Instructions') {
    const value = await registrationPage.getTextareaValue('specialInstructions');
    expect(value).toBe(expectedValue);
  }
});