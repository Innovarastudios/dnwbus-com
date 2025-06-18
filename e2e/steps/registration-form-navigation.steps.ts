import { expect } from '@playwright/test';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type RegistrationData = {
  currentStep?: string;
  formData?: Record<string, string>;
};

Given('I am logged in as a parent', async function () {
  // TODO: Implement proper login flow or use test user
  console.log('TODO: Implement parent login for testing');
  // For now, we'll navigate directly to the registration form
});

Given('I am on the registration form', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
});

Given<RegistrationData>('I am on the {string} step', async function (stepName: string) {
  // Navigate to the specific step
  // TODO: Implement navigation to specific step
  this.data.currentStep = stepName;
  console.log(`TODO: Navigate to ${stepName} step`);
});

When('I click the {string} button', async function (buttonName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (buttonName === 'Back') {
    await registrationPage.clickBackButton();
  } else if (buttonName === 'Next') {
    await registrationPage.clickNextButton();
  } else {
    await this.page.click(`button:has-text("${buttonName}")`);
  }
});

Then<RegistrationData>('I should be on the {string} step', async function (stepName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const currentStep = await registrationPage.getCurrentStep();
  expect(currentStep).toContain(stepName);
  this.data.currentStep = stepName;
});

When('I proceed to the {string} step', async function (stepName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  // Click Next button to proceed
  await registrationPage.clickNextButton();
  // TODO: Add validation that we're on the correct step
});

When<RegistrationData>('I fill in {string} with {string}', async function (fieldName: string, value: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  
  // Initialize form data storage
  if (!this.data.formData) {
    this.data.formData = {};
  }
  
  // Map field names to methods
  switch (fieldName) {
    case 'First Name':
      await registrationPage.fillStudentFirstName(value);
      break;
    case 'Last Name':
      await registrationPage.fillStudentLastName(value);
      break;
    case 'Date of Birth':
      await registrationPage.fillDateOfBirth(value);
      break;
    default:
      // Try generic field fill
      await this.page.fill(`input[name="${fieldName}"]`, value);
  }
  
  this.data.formData[fieldName] = value;
});

Then<RegistrationData>('the {string} field should contain {string}', async function (fieldName: string, expectedValue: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  
  let actualValue: string;
  switch (fieldName) {
    case 'First Name':
      actualValue = await registrationPage.getFieldValue('firstName');
      break;
    case 'Last Name':
      actualValue = await registrationPage.getFieldValue('lastName');
      break;
    case 'Date of Birth':
      actualValue = await registrationPage.getFieldValue('dateOfBirth');
      break;
    default:
      actualValue = await registrationPage.getFieldValue(fieldName);
  }
  
  expect(actualValue).toBe(expectedValue);
});

Given('I have filled in {string} with {string}', async function (fieldName: string, value: string) {
  await this.page.fill(`input[name="${fieldName}"]`, value);
});

When('I clear the {string} field', async function (fieldName: string) {
  await this.page.fill(`input[name="${fieldName}"]`, '');
});

Then('the progress indicator should show step {string} as active', async function (stepNumber: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const activeStep = await registrationPage.getActiveStepNumber();
  expect(activeStep).toBe(stepNumber);
});

Then('the progress indicator should show {string} as the current step', async function (stepName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const currentStep = await registrationPage.getCurrentStep();
  expect(currentStep).toContain(stepName);
});