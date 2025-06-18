import { expect } from '@playwright/test';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

Given('I am on the registration review step', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
  // TODO: Navigate to review step
  console.log('TODO: Navigate to registration review step');
});

Given('the terms and conditions are displayed', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const termsText = await registrationPage.getTermsAndConditionsText();
  expect(termsText.length).toBeGreaterThan(0);
});

Given('the acknowledgment checkbox is unchecked', async function () {
  const checkbox = this.page.locator('input[type="checkbox"][name="acceptTerms"]');
  const isChecked = await checkbox.isChecked();
  if (isChecked) {
    await checkbox.uncheck();
  }
});

Then('the {string} button should be disabled', async function (buttonName: string) {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  if (buttonName === 'Submit Registration') {
    const isEnabled = await registrationPage.isSubmitButtonEnabled();
    expect(isEnabled).toBe(false);
  } else {
    const button = this.page.locator(`button:has-text("${buttonName}")`);
    await expect(button).toBeDisabled();
  }
});

When('I try to click the {string} button', async function (buttonName: string) {
  try {
    await this.page.click(`button:has-text("${buttonName}")`, { force: true });
  } catch {
    // Button might be disabled, which is expected
  }
});

Then('I should see {string}', async function (text: string) {
  await expect(this.page.locator(`text="${text}"`)).toBeVisible();
});

Then('I should remain on the review step', async function () {
  // Check that we're still on the review step
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const currentStep = await registrationPage.getCurrentStep();
  expect(currentStep.toLowerCase()).toContain('review');
});

When('I view the terms and conditions section', async function () {
  // Scroll to terms section if needed
  const termsSection = this.page.locator('.terms-conditions-content, .terms-and-conditions');
  await termsSection.scrollIntoViewIfNeeded();
});

Then('I should see the complete terms and conditions text', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  const termsText = await registrationPage.getTermsAndConditionsText();
  expect(termsText.length).toBeGreaterThan(100); // Ensure substantial text
});

Then('the text should be properly formatted with sections', async function () {
  const sections = await this.page.locator('.terms-conditions-content h2, .terms-conditions-content h3').count();
  expect(sections).toBeGreaterThan(0);
});

Then('the text should include {string}', async function (section: string) {
  const termsContent = this.page.locator('.terms-conditions-content, .terms-and-conditions');
  await expect(termsContent).toContainText(section);
});

Then('the font size should be at least {int}px', async function (minSize: number) {
  const fontSize = await this.page.locator('.terms-conditions-content, .terms-and-conditions').evaluate((el) => {
    return parseInt(window.getComputedStyle(el).fontSize);
  });
  expect(fontSize).toBeGreaterThanOrEqual(minSize);
});

Then('there should be adequate line spacing for readability', async function () {
  const lineHeight = await this.page.locator('.terms-conditions-content, .terms-and-conditions').evaluate((el) => {
    const computed = window.getComputedStyle(el);
    return parseFloat(computed.lineHeight) / parseFloat(computed.fontSize);
  });
  expect(lineHeight).toBeGreaterThanOrEqual(1.4); // At least 1.4x line height
});