import { chromium, Browser, Page, BrowserContext } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, '../../screenshots/registration-flow');

// Test credentials - unique email with consistent password
const TEST_EMAIL = process.env.TEST_EMAIL || `tzvi+test${Date.now()}@melamed.biz`;
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'E2ETest123!';

async function ensureDirectories() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
}

async function captureScreenshot(page: Page, filename: string, fullPage = false) {
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`✓ Captured: ${filename}`);
  return filename;
}

async function handleAuth(page: Page, context: BrowserContext) {
  console.log('🔐 Checking authentication status...');
  
  // Check if we're redirected to login
  if (page.url().includes('login')) {
    console.log('📝 Need to authenticate. Attempting to create account or login...');
    
    // First try to login
    await page.fill('input[type="email"]', TEST_EMAIL);
    await page.fill('input[type="password"]', TEST_PASSWORD);
    await captureScreenshot(page, '00-login-attempt.png');
    
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // If still on login page, try to create account
    if (page.url().includes('login')) {
      console.log('🔄 Login failed, trying to create new account...');
      
      // Look for signup link
      const signupLink = await page.$('a[href*="signup"], a:has-text("Sign up"), a:has-text("Create account")');
      if (signupLink) {
        await signupLink.click();
        await page.waitForLoadState('networkidle');
        
        // Fill signup form
        await page.fill('input[type="email"]', TEST_EMAIL);
        await page.fill('input[type="password"]', TEST_PASSWORD);
        
        // Look for confirm password field
        const confirmPasswordField = await page.$('input[name="confirmPassword"], input[placeholder*="Confirm"]');
        if (confirmPasswordField) {
          await confirmPasswordField.fill(TEST_PASSWORD);
        }
        
        await captureScreenshot(page, '00-signup-filled.png');
        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);
      }
    }
  }
  
  // Check if we're successfully authenticated and on portal
  if (page.url().includes('portal') && !page.url().includes('login')) {
    console.log('✅ Authentication successful!');
    return true;
  }
  
  // If production URL redirect, go back to localhost
  if (!page.url().includes('localhost')) {
    console.log('🔄 Redirected to production, going back to localhost...');
    const localUrl = page.url().replace(/https?:\/\/[^\/]+/, BASE_URL);
    await page.goto(localUrl);
    await page.waitForLoadState('networkidle');
  }
  
  return false;
}

async function fillParentInfo(page: Page) {
  console.log('📝 Filling parent information...');
  
  await page.waitForSelector('input[name="first_name"]', { timeout: 10000 });
  
  await page.fill('input[name="first_name"]', 'Test');
  await page.fill('input[name="last_name"]', 'Parent');
  await page.fill('input[name="phone_number"]', '647-555-0123');
  
  const addressInput = await page.$('input[placeholder*="address"]');
  if (addressInput) {
    await addressInput.fill('123 Test Street, Toronto, ON M5V 3A8');
    await page.waitForTimeout(1000);
  }
}

async function fillStudentInfo(page: Page) {
  console.log('📝 Filling student information...');
  
  await page.waitForSelector('input[name*="name"]', { timeout: 10000 });
  
  const nameInput = await page.$('input[name*="name"]');
  if (nameInput) {
    await nameInput.fill('Test Student');
  }
  
  const ageSelect = await page.$('select[name*="age"]');
  if (ageSelect) {
    await ageSelect.selectOption('10');
  }
  
  const gradeSelect = await page.$('select[name*="grade"]');
  if (gradeSelect) {
    await gradeSelect.selectOption('5');
  }
  
  const schoolSelect = await page.$('select[name*="school"]');
  if (schoolSelect) {
    const options = await schoolSelect.$$eval('option', opts => opts.map(opt => opt.value));
    if (options.length > 1) {
      await schoolSelect.selectOption(options[1]);
    }
  }
  
  const routeSelect = await page.$('select[name*="route"]');
  if (routeSelect) {
    await page.waitForTimeout(1000);
    const options = await routeSelect.$$eval('option', opts => opts.map(opt => opt.value));
    if (options.length > 1) {
      await routeSelect.selectOption(options[1]);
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
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();
  const screenshots: string[] = [];
  
  try {
    console.log('🚀 Starting registration flow capture...\n');

    // Try direct navigation first
    console.log('📸 Attempting direct navigation to registration...');
    await page.goto(`${BASE_URL}/portal/register/parent-info`);
    await page.waitForLoadState('networkidle');
    
    // Handle authentication if needed
    const authSuccess = await handleAuth(page, context);
    
    if (!authSuccess && page.url().includes('login')) {
      console.log('⚠️  Unable to authenticate. Trying registration link workaround...');
      
      // Try accessing registration via a direct link (might bypass auth)
      await page.goto(`${BASE_URL}/portal/register`);
      await page.waitForLoadState('networkidle');
      
      // If still on login, we can't proceed
      if (page.url().includes('login')) {
        console.log('❌ Registration requires authentication. Please provide valid credentials or disable auth requirement.');
        console.log(`\nTo run with credentials:\nTEST_EMAIL=your@email.com TEST_PASSWORD=yourpassword pnpm -F e2e script capture-registration-flow-with-auth`);
        return;
      }
    }
    
    // Ensure we're on localhost if redirected
    if (!page.url().includes('localhost') && BASE_URL.includes('localhost')) {
      const localUrl = page.url().replace(/https?:\/\/[^\/]+/, BASE_URL);
      await page.goto(localUrl);
      await page.waitForLoadState('networkidle');
    }
    
    // Now capture the registration flow
    if (!page.url().includes('parent-info')) {
      await page.goto(`${BASE_URL}/portal/register/parent-info`);
      await page.waitForLoadState('networkidle');
    }
    
    screenshots.push(await captureScreenshot(page, '01-parent-info-empty.png', true));
    
    await fillParentInfo(page);
    screenshots.push(await captureScreenshot(page, '02-parent-info-filled.png', true));
    
    // Continue with rest of flow...
    console.log('📸 Moving to student info step...');
    const nextButton = await page.$('button:has-text("Next")');
    if (nextButton) {
      await nextButton.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '03-student-info-empty.png', true));
    
    await fillStudentInfo(page);
    screenshots.push(await captureScreenshot(page, '04-student-info-filled.png', true));
    
    // Continue through remaining steps...
    const steps = [
      { name: 'door-to-door', screenshot: '05-door-to-door.png' },
      { name: 'terms and conditions', screenshot: '06-terms-conditions.png' },
      { name: 'payment policy', screenshot: '08-payment-policy.png' },
      { name: 'order summary', screenshot: '09-order-summary.png' }
    ];
    
    for (const step of steps) {
      console.log(`📸 Moving to ${step.name} step...`);
      const nextBtn = await page.$('button:has-text("Next")');
      if (nextBtn) {
        await nextBtn.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
      }
      
      // Special handling for terms
      if (step.name === 'terms and conditions') {
        screenshots.push(await captureScreenshot(page, step.screenshot, true));
        const agreeButton = await page.$('button:has-text("I Agree")');
        if (agreeButton) {
          await agreeButton.click();
          await page.waitForTimeout(500);
          screenshots.push(await captureScreenshot(page, '07-terms-agreed.png', true));
        }
      } else {
        screenshots.push(await captureScreenshot(page, step.screenshot, true));
      }
    }
    
    console.log('\n✅ Screenshot capture complete!');
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(`📸 Captured ${screenshots.length} screenshots`);
    console.log(`\n📧 Test account used: ${TEST_EMAIL}`);
    
  } catch (error) {
    console.error('❌ Error during capture:', error);
  } finally {
    await browser.close();
  }
}

// Run the capture
console.log(`
DNWbus Registration Flow Screenshot Capture (With Auth Handling)
==============================================================

This script will capture screenshots of the registration flow.
It will attempt to handle authentication automatically.

Test Email: ${TEST_EMAIL}
Test Password: ${TEST_PASSWORD}

Starting capture...
`);

captureRegistrationFlow().catch(console.error);