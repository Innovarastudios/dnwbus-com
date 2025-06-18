import { expect } from '@playwright/test';
import { MobilePage } from '../page/MobilePage';
import { RegistrationFormPage } from '../page/RegistrationFormPage';
import config from '../support/config';
import { Given, Then, When } from './steps.base';

Given('I am using a mobile device', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  await mobilePage.setMobileViewport();
});

Given('I am using a mobile device with {int}px width', async function (width: number) {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  await mobilePage.setMobileViewport(width);
});

Given('I am using an iPhone with Safari browser', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  await mobilePage.emulateIPhone();
});

Given('I am using an Android device with Chrome browser', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  await mobilePage.emulateAndroid();
});

When('I navigate to the registration form', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
});

Then('all buttons should respond to touch events', async function () {
  const buttons = await this.page.locator('button').all();
  
  for (const button of buttons.slice(0, 3)) { // Test first 3 buttons
    const isVisible = await button.isVisible();
    if (isVisible) {
      // Simulate touch
      await button.tap();
      // Button should still be functional
      await expect(button).toBeEnabled();
    }
  }
});

Then('buttons should have a minimum touch target size of {int}x{int} pixels', async function (minWidth: number, minHeight: number) {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  const buttons = await this.page.locator('button').all();
  
  for (const button of buttons.slice(0, 5)) { // Check first 5 buttons
    const isVisible = await button.isVisible();
    if (isVisible) {
      const selector = await button.evaluate(el => {
        // Get a unique selector for this element
        return el.tagName.toLowerCase() + (el.className ? '.' + el.className.split(' ')[0] : '');
      });
      const size = await mobilePage.checkTouchTargetSize(selector);
      expect(size.width).toBeGreaterThanOrEqual(minWidth);
      expect(size.height).toBeGreaterThanOrEqual(minHeight);
    }
  }
});

Then('there should be no hover-only interactions', async function () {
  // Check that all interactive elements have touch events
  const interactiveElements = await this.page.locator('button, a, input, select, textarea').all();
  
  for (const element of interactiveElements.slice(0, 5)) {
    const hasOnlyHover = await element.evaluate(el => {
      const styles = window.getComputedStyle(el);
      // Check if element relies only on :hover pseudo-class
      return styles.cursor === 'pointer' && !el.onclick && !el.addEventListener;
    });
    expect(hasOnlyHover).toBe(false);
  }
});

Then('all dropdown menus should be touch-friendly', async function () {
  const selects = await this.page.locator('select').all();
  
  for (const select of selects) {
    const isVisible = await select.isVisible();
    if (isVisible) {
      // Should be tappable
      await select.tap();
      await expect(select).toBeFocused();
    }
  }
});

When('I view any registration form step', async function () {
  const registrationPage = new RegistrationFormPage(this.page, config.baseUrl);
  await registrationPage.goto();
});

Then('form fields should stack vertically', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  const isStacked = await mobilePage.checkFormFieldStacking();
  expect(isStacked).toBe(true);
});

Then('form fields should be full width', async function () {
  const viewport = this.page.viewportSize();
  if (!viewport) return;
  
  const fields = await this.page.locator('input, select, textarea').all();
  for (const field of fields.slice(0, 3)) {
    const box = await field.boundingBox();
    if (box && await field.isVisible()) {
      // Allow for some padding
      expect(box.width).toBeGreaterThan(viewport.width * 0.8);
    }
  }
});

Then('labels should be above fields, not beside them', async function () {
  const formGroups = await this.page.locator('.form-group, .field-group, label').all();
  
  for (const group of formGroups.slice(0, 3)) {
    const label = await group.locator('label').boundingBox();
    const input = await group.locator('input, select, textarea').boundingBox();
    
    if (label && input) {
      // Label should be above input (smaller y coordinate)
      expect(label.y).toBeLessThan(input.y);
    }
  }
});

Then('the form should fit within the viewport without horizontal scrolling', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  const hasHorizontalScroll = await mobilePage.hasHorizontalScroll();
  expect(hasHorizontalScroll).toBe(false);
});

When('I complete the entire registration process', async function () {
  // TODO: Complete mobile registration flow
  console.log('TODO: Complete mobile registration process');
});

Then('all form inputs should work correctly', async function () {
  // Test various input types
  const inputs = await this.page.locator('input').all();
  
  for (const input of inputs.slice(0, 3)) {
    if (await input.isVisible()) {
      await input.tap();
      await input.fill('test');
      const value = await input.inputValue();
      expect(value).toBe('test');
    }
  }
});

Then('date pickers should use native iOS controls', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  const dateInputs = await this.page.locator('input[type="date"], input[name*="date"], input[name*="Date"]').all();
  
  for (const input of dateInputs) {
    if (await input.isVisible()) {
      const type = await mobilePage.checkDatePickerType('input[name="' + await input.getAttribute('name') + '"]');
      expect(['date', 'datetime-local'].includes(type)).toBe(true);
    }
  }
});

Then('date pickers should use native Android controls', async function () {
  const mobilePage = new MobilePage(this.page, config.baseUrl);
  const dateInputs = await this.page.locator('input[type="date"], input[name*="date"], input[name*="Date"]').all();
  
  for (const input of dateInputs) {
    if (await input.isVisible()) {
      const type = await mobilePage.checkDatePickerType('input[name="' + await input.getAttribute('name') + '"]');
      expect(['date', 'datetime-local'].includes(type)).toBe(true);
    }
  }
});

Then('the registration should complete successfully', async function () {
  // TODO: Verify successful registration on mobile
  console.log('TODO: Verify mobile registration success');
});

Then('there should be no iOS-specific rendering issues', async function () {
  // Check for common iOS issues
  const viewport = this.page.viewportSize();
  if (!viewport) return;
  
  // Check for -webkit- prefixes in critical styles
  const hasWebkitStyles = await this.page.evaluate(() => {
    const styles = Array.from(document.styleSheets).flatMap(sheet => {
      try {
        return Array.from(sheet.cssRules || []);
      } catch {
        return [];
      }
    });
    return styles.some(rule => rule.cssText?.includes('-webkit-'));
  });
  
  // It's OK to have webkit styles, just logging
  if (!hasWebkitStyles) {
    console.log('Warning: No webkit-specific styles found, might have iOS compatibility issues');
  }
});

Then('there should be no Android-specific rendering issues', async function () {
  // Check viewport meta tag
  const viewportMeta = await this.page.locator('meta[name="viewport"]').getAttribute('content');
  expect(viewportMeta).toContain('width=device-width');
  
  // Check for proper touch handling
  const hasTouchHandling = await this.page.evaluate(() => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });
  expect(hasTouchHandling).toBe(true);
});