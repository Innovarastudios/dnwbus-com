import { expect } from '@playwright/test';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

type RegistrationData = {
  currentStep?: string;
  formData?: Record<string, string>;
};

Given('I am logged in as a parent', async function () {
  // For now, we'll use a direct navigation approach
  // In a real test environment, you would:
  // 1. Create a test user via API or database
  // 2. Log in with those credentials
  // 3. Verify the login was successful
  
  // Navigate to login page
  await this.page.goto(`${config.baseUrl}/login`);
  
  // Check if we need to actually log in or if we can bypass for testing
  const currentUrl = this.page.url();
  if (currentUrl.includes('/login')) {
    // In a real scenario, you'd have test credentials
    // For now, we'll just navigate to the portal
    await this.page.goto(`${config.baseUrl}/portal`);
  }
});

Given('I am on the registration form', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
});

Given<RegistrationData>('I am on the {string} step', async function (stepName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  
  // Map step names to step numbers
  const stepMap: Record<string, number> = {
    'Parent Information': 1,
    'Student Information': 2,
    'Route Selection': 3,
    'Schedule': 4,
    'Review': 5
  };
  
  // Get current step
  const currentStepText = await registrationPage.getCurrentStep();
  let currentStepNumber = 1;
  
  // Find current step number
  for (const [name, num] of Object.entries(stepMap)) {
    if (currentStepText.includes(name)) {
      currentStepNumber = num;
      break;
    }
  }
  
  const targetStepNumber = stepMap[stepName] || 1;
  
  // Navigate to the target step
  if (currentStepNumber < targetStepNumber) {
    // Click Next until we reach the target step
    for (let i = currentStepNumber; i < targetStepNumber; i++) {
      await registrationPage.clickNextButton();
      await this.page.waitForTimeout(500); // Small delay for navigation
    }
  } else if (currentStepNumber > targetStepNumber) {
    // Click Back until we reach the target step
    for (let i = currentStepNumber; i > targetStepNumber; i--) {
      await registrationPage.clickBackButton();
      await this.page.waitForTimeout(500); // Small delay for navigation
    }
  }
  
  this.data.currentStep = stepName;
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



Given('I have filled in {string} with {string}', async function (fieldName: string, value: string) {
  // Use the common fill in step
  await this.page.fill(`input[name="${fieldName.toLowerCase().replace(/\s+/g, '')}"]`, value);
});

When('I clear the {string} field', async function (fieldName: string) {
  const fieldNameLower = fieldName.toLowerCase().replace(/\s+/g, '');
  await this.page.fill(`input[name="${fieldNameLower}"]`, '');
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