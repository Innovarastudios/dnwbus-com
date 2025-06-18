import { Page } from '@playwright/test';

export class SignupPage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  get url() {
    return this.baseUrl + '/signup';
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async isLoaded(): Promise<boolean> {
    try {
      await this.page.waitForSelector('text=Register', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async selectPrefix(prefix: string) {
    await this.page.getByRole('textbox', { name: 'Prefix' }).click();
    await this.page.getByRole('option', { name: prefix }).click();
  }

  async fillFirstName(firstName: string) {
    await this.page.getByLabel('First Name').fill(firstName);
  }

  async fillLastName(lastName: string) {
    await this.page.getByLabel('Last Name').fill(lastName);
  }

  async fillEmail(email: string) {
    await this.page.getByLabel('Email').fill(email);
  }

  async fillPhoneNumber(phoneNumber: string) {
    await this.page.getByLabel('Phone Number').fill(phoneNumber);
  }

  async fillPassword(password: string) {
    await this.page
      .getByRole('textbox', { name: 'Password', exact: true })
      .fill(password);
  }

  async fillConfirmPassword(confirmPassword: string) {
    await this.page.getByLabel('Confirm Password').fill(confirmPassword);
  }

  async clickRegister() {
    await this.page.getByRole('button', { name: 'Register' }).click();
  }

  async fillForm({
    prefix,
    firstName,
    lastName,
    phoneNumber,
    email,
    password,
    confirmPassword,
  }: {
    prefix: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) {
    await this.selectPrefix(prefix);
    await this.fillFirstName(firstName);
    await this.fillLastName(lastName);
    await this.fillPhoneNumber(phoneNumber);
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.fillConfirmPassword(confirmPassword);
  }

  async isRegisterButtonEnabled(): Promise<boolean> {
    return this.page.getByRole('button', { name: 'Register' }).isEnabled();
  }

  async getErrorMessage(): Promise<string> {
    return await this.page.locator('.error-message').first().textContent() || '';
  }

  async hasErrorMessage(message: string): Promise<boolean> {
    return this.page.locator(`.error-message:has-text("${message}")`).isVisible();
  }

  async waitForSuccessMessage() {
    await this.page.waitForSelector('.success-message', { timeout: 5000 });
  }

  async getSuccessMessage(): Promise<string> {
    return await this.page.locator('.success-message').textContent() || '';
  }

  async isOnSignupPage(): Promise<boolean> {
    const url = this.page.url();
    return url.includes('/signup');
  }

  async fillSignupForm(email: string, password: string) {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.fillConfirmPassword(password);
  }

  async signup(email: string, password: string) {
    await this.fillSignupForm(email, password);
    await this.clickRegister();
  }

  async clickRegisterButton() {
    await this.clickRegister();
  }
}
