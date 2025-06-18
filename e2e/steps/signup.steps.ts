import { expect } from '@playwright/test';
import { HomePage } from '../page/HomePage';
import { SignupPage } from '../page/SignupPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

Given('I am on the home page', async function () {
  const homePage = new HomePage(this.page, config.baseUrl);
  await homePage.goto();
});


When('I click on the {string} button', async function (buttonName) {
  await this.page.getByRole('button', { name: buttonName }).click();
});

Then('I should see the signup page', async function () {
  const signupPage = new SignupPage(this.page, config.baseUrl);
  await expect(signupPage.isLoaded()).resolves.toBe(true);
});

type SignupData = {
  signupEmail: string;
};

When<SignupData>(
  'I fill in the signup form with valid credentials',
  async function () {
    const signupPage = new SignupPage(this.page, config.baseUrl);
    const uniqueEmail = `ploni.almoni+${Date.now()}@example.com`;
    this.data.signupEmail = uniqueEmail;
    await signupPage.fillForm({
      prefix: 'Mr.',
      firstName: 'Ploni',
      lastName: 'Almoni',
      phoneNumber: '555-123-4567',
      email: uniqueEmail,
      password: 'password',
      confirmPassword: 'password',
    });
  },
);


Then('I should receive an email with a link to verify my account', function () {
  return 'manual testing required';
});
