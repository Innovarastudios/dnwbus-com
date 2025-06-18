import { Page } from '@playwright/test';

export class LoginPage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  get url() {
    return `${this.baseUrl}/portal/login`;
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async fillEmail(email: string) {
    await this.page.fill('input[name="email"]', email);
  }

  async fillPassword(password: string) {
    await this.page.fill('input[name="password"]', password);
  }

  async clickLoginButton() {
    await this.page.click('button:has-text("Login")');
  }

  async login(email: string, password: string) {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.clickLoginButton();
  }

  async isLoggedIn(): Promise<boolean> {
    // Check if redirected to dashboard or if logout button is visible
    try {
      await this.page.waitForSelector('button:has-text("Logout")', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async getForgotPasswordLink() {
    return this.page.locator('a:has-text("Forgot Password")');
  }
}