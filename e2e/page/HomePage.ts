import { Page } from '@playwright/test';

export class HomePage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  get url() {
    return this.baseUrl;
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async isLoaded(): Promise<boolean> {
    return this.page.getByText('Darchei Noam Ways').isVisible();
  }

  async clickSignupLink() {
    await this.page.click('a:has-text("Sign up")');
  }

  async clickRegisterLoginButton() {
    await this.page.click('button:has-text("Register/Login"), a:has-text("Register/Login")');
  }

  async isRegisterLoginButtonVisible(): Promise<boolean> {
    return this.page.locator('button:has-text("Register/Login"), a:has-text("Register/Login")').isVisible();
  }

  async getRegisterLoginButton() {
    return this.page.locator('button:has-text("Register/Login"), a:has-text("Register/Login")').first();
  }

  async getButtonTextSize(buttonText: string): Promise<number> {
    const button = this.page.locator(`button:has-text("${buttonText}"), a:has-text("${buttonText}")`).first();
    const fontSize = await button.evaluate((el) => {
      return parseInt(window.getComputedStyle(el).fontSize);
    });
    return fontSize;
  }

  async getButtonContrast(buttonText: string): Promise<{ background: string; color: string }> {
    const button = this.page.locator(`button:has-text("${buttonText}"), a:has-text("${buttonText}")`).first();
    const styles = await button.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        background: computed.backgroundColor,
        color: computed.color,
      };
    });
    return styles;
  }

  async scrollDown() {
    await this.page.evaluate(() => window.scrollBy(0, 500));
  }

  async isElementInHeader(selector: string): Promise<boolean> {
    const header = this.page.locator('header, nav, .header, .navigation').first();
    const element = header.locator(selector);
    return element.isVisible();
  }

  async clickBookCharter() {
    await this.page.click('button:has-text("Book a Charter"), a:has-text("Book a Charter")');
  }

  async clickReadMore(index: number = 0) {
    const readMoreButtons = this.page.locator('button:has-text("Read more"), a:has-text("Read more")');
    await readMoreButtons.nth(index).click();
  }

  async hasHoverState(buttonText: string): Promise<boolean> {
    const button = this.page.locator(`button:has-text("${buttonText}"), a:has-text("${buttonText}")`).first();
    const initialStyles = await button.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    
    await button.hover();
    await this.page.waitForTimeout(100);
    
    const hoverStyles = await button.evaluate((el) => window.getComputedStyle(el).backgroundColor);
    return initialStyles !== hoverStyles;
  }

  async hasVisualHierarchy(): Promise<boolean> {
    // Check if there's a clear visual hierarchy with headings
    const h1Exists = await this.page.locator('h1').isVisible();
    const h2Exists = await this.page.locator('h2').count() > 0;
    const ctaButtonsExist = await this.page.locator('button, a.button, .cta').count() > 0;
    
    return h1Exists && h2Exists && ctaButtonsExist;
  }
}
