import { chromium, Browser, Page, BrowserContext } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, '../../screenshots/registration-flow');

async function ensureDirectories() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
}

async function captureScreenshot(page: Page, filename: string, fullPage = false) {
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`✓ Captured: ${filename}`);
  return filename;
}

async function fillParentInfo(page: Page) {
  console.log('📝 Filling parent information...');
  
  // Wait for form to be ready
  await page.waitForSelector('input[name="first_name"]', { timeout: 10000 });
  
  // Fill parent info
  await page.fill('input[name="first_name"]', 'Test');
  await page.fill('input[name="last_name"]', 'Parent');
  await page.fill('input[name="phone_number"]', '647-555-0123');
  
  // Fill address
  const addressInput = await page.$('input[placeholder*="address"]');
  if (addressInput) {
    await addressInput.fill('123 Test Street, Toronto, ON M5V 3A8');
    await page.waitForTimeout(1000); // Wait for any autocomplete
  }
}

async function fillStudentInfo(page: Page) {
  console.log('📝 Filling student information...');
  
  // Wait for form to be ready
  await page.waitForSelector('input[name*="name"]', { timeout: 10000 });
  
  // Fill student info
  const nameInput = await page.$('input[name*="name"]');
  if (nameInput) {
    await nameInput.fill('Test Student');
  }
  
  // Select age
  const ageSelect = await page.$('select[name*="age"]');
  if (ageSelect) {
    await ageSelect.selectOption('10');
  }
  
  // Select grade
  const gradeSelect = await page.$('select[name*="grade"]');
  if (gradeSelect) {
    await gradeSelect.selectOption('5');
  }
  
  // Select school
  const schoolSelect = await page.$('select[name*="school"]');
  if (schoolSelect) {
    const options = await schoolSelect.$$eval('option', opts => opts.map(opt => opt.value));
    if (options.length > 1) {
      await schoolSelect.selectOption(options[1]); // Select first real option
    }
  }
  
  // Select route
  const routeSelect = await page.$('select[name*="route"]');
  if (routeSelect) {
    await page.waitForTimeout(1000); // Wait for routes to load
    const options = await routeSelect.$$eval('option', opts => opts.map(opt => opt.value));
    if (options.length > 1) {
      await routeSelect.selectOption(options[1]); // Select first real option
    }
  }
}

async function captureRegistrationFlow() {
  await ensureDirectories();
  
  const browser = await chromium.launch({ 
    headless: true,
    slowMo: 500
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    // Set a fake authenticated state
    storageState: {
      cookies: [],
      origins: []
    }
  });
  
  const page = await context.newPage();
  const screenshots: string[] = [];
  
  try {
    console.log('🚀 Starting registration flow capture...\n');

    // Navigate directly to registration
    console.log('📸 Navigating to parent info step...');
    await page.goto(`${BASE_URL}/portal/register/parent-info`);
    await page.waitForLoadState('networkidle');
    
    // Check if we're on the registration page
    if (page.url().includes('login')) {
      console.log('❌ Registration requires authentication. Please run the authenticated script.');
      return;
    }
    
    screenshots.push(await captureScreenshot(page, '01-parent-info-empty.png', true));
    
    // Fill parent info
    await fillParentInfo(page);
    screenshots.push(await captureScreenshot(page, '02-parent-info-filled.png', true));
    
    // Navigate to student info
    console.log('📸 Moving to student info step...');
    const nextButton = await page.$('button:has-text("Next")');
    if (nextButton) {
      await nextButton.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '03-student-info-empty.png', true));
    
    // Fill student info
    await fillStudentInfo(page);
    screenshots.push(await captureScreenshot(page, '04-student-info-filled.png', true));
    
    // Navigate to door-to-door
    console.log('📸 Moving to door-to-door step...');
    const nextButton2 = await page.$('button:has-text("Next")');
    if (nextButton2) {
      await nextButton2.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '05-door-to-door.png', true));
    
    // Navigate to terms
    console.log('📸 Moving to terms and conditions...');
    const nextButton3 = await page.$('button:has-text("Next")');
    if (nextButton3) {
      await nextButton3.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '06-terms-conditions.png', true));
    
    // Click agree
    const agreeButton = await page.$('button:has-text("I Agree")');
    if (agreeButton) {
      await agreeButton.click();
      await page.waitForTimeout(500);
      screenshots.push(await captureScreenshot(page, '07-terms-agreed.png', true));
    }
    
    // Navigate to payment policy
    console.log('📸 Moving to payment policy...');
    const nextButton4 = await page.$('button:has-text("Next")');
    if (nextButton4) {
      await nextButton4.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '08-payment-policy.png', true));
    
    // Navigate to order summary
    console.log('📸 Moving to order summary...');
    const nextButton5 = await page.$('button:has-text("Next")');
    if (nextButton5) {
      await nextButton5.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '09-order-summary.png', true));
    
    console.log('\n✅ Screenshot capture complete!');
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(`📸 Captured ${screenshots.length} screenshots`);
    
  } catch (error) {
    console.error('❌ Error during capture:', error);
  } finally {
    await browser.close();
  }
}

// Run the capture
console.log(`
DNWbus Registration Flow Screenshot Capture
==========================================

This script will capture screenshots of the registration flow.
Note: This requires authentication to be disabled or a valid session.

Starting capture...
`);

captureRegistrationFlow().catch(console.error);