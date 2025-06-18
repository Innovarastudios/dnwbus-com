import { Page, devices } from '@playwright/test';

export class MobilePage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  async emulateMobileDevice(deviceName: keyof typeof devices) {
    const device = devices[deviceName];
    await this.page.setViewportSize(device.viewport);
    await this.page.setUserAgent(device.userAgent);
  }

  async emulateIPhone() {
    await this.emulateMobileDevice('iPhone 12');
  }

  async emulateAndroid() {
    await this.emulateMobileDevice('Pixel 5');
  }

  async setMobileViewport(width: number = 375, height: number = 667) {
    await this.page.setViewportSize({ width, height });
  }

  async checkTouchTargetSize(selector: string): Promise<{ width: number; height: number }> {
    const element = this.page.locator(selector);
    const box = await element.boundingBox();
    return {
      width: box?.width || 0,
      height: box?.height || 0,
    };
  }

  async hasHorizontalScroll(): Promise<boolean> {
    const hasScroll = await this.page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    return hasScroll;
  }

  async isElementInViewport(selector: string): Promise<boolean> {
    const element = this.page.locator(selector);
    const isInViewport = await element.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
      );
    });
    return isInViewport;
  }

  async checkFormFieldStacking(): Promise<boolean> {
    // Check if form fields are stacked vertically
    const fields = await this.page.locator('input, select, textarea').all();
    if (fields.length < 2) return true;

    let previousBottom = 0;
    for (const field of fields) {
      const box = await field.boundingBox();
      if (!box) continue;
      if (box.y < previousBottom) return false; // Not stacked vertically
      previousBottom = box.y + box.height;
    }
    return true;
  }

  async isKeyboardObscuringInput(): Promise<boolean> {
    // Focus on an input to trigger keyboard
    await this.page.locator('input').first().focus();
    await this.page.waitForTimeout(500); // Wait for keyboard animation

    // Check if focused input is visible
    const focusedElement = await this.page.evaluate(() => {
      const element = document.activeElement as HTMLElement;
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight;
    });

    return !focusedElement;
  }

  async checkDatePickerType(selector: string): Promise<string> {
    const inputType = await this.page.locator(selector).getAttribute('type');
    return inputType || 'text';
  }

  async simulateTouchEvent(selector: string) {
    const element = this.page.locator(selector);
    await element.tap();
  }

  async checkHamburgerMenuExists(): Promise<boolean> {
    return this.page.locator('.hamburger-menu, .mobile-menu-toggle, [aria-label*="menu"]').isVisible();
  }

  async getTextSize(selector: string): Promise<number> {
    const fontSize = await this.page.locator(selector).evaluate((el) => {
      return parseInt(window.getComputedStyle(el).fontSize);
    });
    return fontSize;
  }

  async canReadWithoutZooming(selector: string, minSize: number = 14): Promise<boolean> {
    const fontSize = await this.getTextSize(selector);
    return fontSize >= minSize;
  }

  async measurePageLoadTime(): Promise<number> {
    const startTime = Date.now();
    await this.page.reload();
    await this.page.waitForLoadState('networkidle');
    return Date.now() - startTime;
  }

  async checkResponsiveImages(): Promise<boolean> {
    const images = await this.page.locator('img').all();
    for (const img of images) {
      const box = await img.boundingBox();
      if (!box) continue;
      const viewport = this.page.viewportSize();
      if (!viewport) continue;
      if (box.width > viewport.width) return false;
    }
    return true;
  }
}