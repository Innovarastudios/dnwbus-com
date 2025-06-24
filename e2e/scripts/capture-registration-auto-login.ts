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

async function signupAndWaitForVerification(page: Page) {
  console.log('🔐 Creating new account...');
  
  // Look for signup link
  const signupLink = await page.$('a[href*="signup"], a:has-text("Sign up"), a:has-text("Create account"), a:has-text("Register")');
  if (signupLink) {
    await signupLink.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Fill signup form
    console.log('📝 Filling signup form...');
    await page.fill('input[type="email"]', TEST_EMAIL);
    await page.fill('input[type="password"]', TEST_PASSWORD);
    
    // Look for confirm password field
    const confirmPasswordField = await page.$('input[name="confirmPassword"], input[placeholder*="Confirm"], input[placeholder*="confirm"]');
    if (confirmPasswordField) {
      await confirmPasswordField.fill(TEST_PASSWORD);
    }
    
    await captureScreenshot(page, '00-signup-filled.png');
    
    // Submit signup
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    console.log('\n✅ Account created!');
    console.log(`📧 Email sent to: ${TEST_EMAIL}`);
    console.log('\n⏸️  PAUSING FOR EMAIL VERIFICATION');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('1. Check your email for the verification link');
    console.log('2. Copy the verification link');
    console.log('3. Paste it in this browser window');
    console.log('4. Press ENTER here when you\'ve verified the email');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Wait for user to press Enter
    await new Promise((resolve) => {
      process.stdin.once('data', resolve);
    });
    
    console.log('✅ Continuing with login...\n');
    return true;
  }
  return false;
}

async function autoLogin(page: Page) {
  console.log('🔑 Logging in with created account...');
  
  // Navigate to login if not already there
  if (!page.url().includes('login')) {
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
  }
  
  // Fill login form
  await page.fill('input[type="email"]', TEST_EMAIL);
  await page.fill('input[type="password"]', TEST_PASSWORD);
  await captureScreenshot(page, '01-login-filled.png');
  
  // Submit login
  await page.click('button[type="submit"]');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  // Check if login successful
  if (!page.url().includes('login')) {
    console.log('✅ Login successful!');
    return true;
  } else {
    console.log('❌ Login failed. Please check credentials.');
    return false;
  }
}

async function captureRegistrationFlow() {
  await ensureDirectories();
  
  const browser = await chromium.launch({ 
    headless: false, // Show browser for verification
    slowMo: 500
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();
  const screenshots: string[] = [];
  
  try {
    console.log('🚀 Starting registration flow capture...\n');
    console.log(`📧 Test email: ${TEST_EMAIL}`);
    console.log(`🔑 Test password: ${TEST_PASSWORD}\n`);

    // Navigate to login first
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
    
    // Create account and wait for verification
    const signupSuccess = await signupAndWaitForVerification(page);
    
    if (!signupSuccess) {
      console.log('❌ Could not find signup link');
      return;
    }
    
    // Auto login after verification
    const loginSuccess = await autoLogin(page);
    
    if (!loginSuccess) {
      console.log('❌ Could not login. Exiting.');
      return;
    }
    
    // Navigate to registration
    console.log('\n📸 Starting registration capture...');
    await page.goto(`${BASE_URL}/portal/register/parent-info`);
    await page.waitForLoadState('networkidle');
    
    // Ensure we're on localhost if redirected
    if (!page.url().includes('localhost') && BASE_URL.includes('localhost')) {
      const localUrl = page.url().replace(/https?:\/\/[^\/]+/, BASE_URL);
      await page.goto(localUrl);
      await page.waitForLoadState('networkidle');
    }
    
    // Capture parent info
    screenshots.push(await captureScreenshot(page, '02-parent-info-empty.png', true));
    
    // Fill parent info
    console.log('📝 Filling parent information...');
    await page.fill('input[name="first_name"]', 'Test');
    await page.fill('input[name="last_name"]', 'Parent');
    await page.fill('input[name="phone_number"]', '647-555-0123');
    
    const addressInput = await page.$('input[placeholder*="address"]');
    if (addressInput) {
      await addressInput.fill('123 Test Street, Toronto, ON M5V 3A8');
      await page.waitForTimeout(1000);
    }
    
    screenshots.push(await captureScreenshot(page, '03-parent-info-filled.png', true));
    
    // Navigate to student info
    console.log('📸 Moving to student info step...');
    await page.click('button:has-text("Next")');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    screenshots.push(await captureScreenshot(page, '04-student-info-empty.png', true));
    
    // Fill student info
    console.log('📝 Filling student information...');
    const nameInput = await page.$('input[name*="name"]');
    if (nameInput) await nameInput.fill('Test Student');
    
    const ageSelect = await page.$('select[name*="age"]');
    if (ageSelect) await ageSelect.selectOption('10');
    
    const gradeSelect = await page.$('select[name*="grade"]');
    if (gradeSelect) await gradeSelect.selectOption('5');
    
    const schoolSelect = await page.$('select[name*="school"]');
    if (schoolSelect) {
      await page.waitForTimeout(1000);
      const options = await schoolSelect.$$eval('option', opts => opts.map(opt => opt.value));
      if (options.length > 1) await schoolSelect.selectOption(options[1]);
    }
    
    const routeSelect = await page.$('select[name*="route"]');
    if (routeSelect) {
      await page.waitForTimeout(1000);
      const options = await routeSelect.$$eval('option', opts => opts.map(opt => opt.value));
      if (options.length > 1) await routeSelect.selectOption(options[1]);
    }
    
    screenshots.push(await captureScreenshot(page, '05-student-info-filled.png', true));
    
    // Continue through remaining steps
    const steps = [
      { name: 'door-to-door', screenshot: '06-door-to-door.png' },
      { name: 'terms and conditions', screenshot: '07-terms-conditions.png' },
      { name: 'payment policy', screenshot: '09-payment-policy.png' },
      { name: 'order summary', screenshot: '10-order-summary.png' }
    ];
    
    for (const step of steps) {
      console.log(`📸 Moving to ${step.name} step...`);
      await page.click('button:has-text("Next")');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      
      // Special handling for terms
      if (step.name === 'terms and conditions') {
        screenshots.push(await captureScreenshot(page, step.screenshot, true));
        const agreeButton = await page.$('button:has-text("I Agree")');
        if (agreeButton) {
          await agreeButton.click();
          await page.waitForTimeout(500);
          screenshots.push(await captureScreenshot(page, '08-terms-agreed.png', true));
        }
      } else {
        screenshots.push(await captureScreenshot(page, step.screenshot, true));
      }
    }
    
    console.log('\n✅ Screenshot capture complete!');
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(`📸 Captured ${screenshots.length} screenshots`);
    
  } catch (error) {
    console.error('❌ Error during capture:', error);
  } finally {
    await browser.close();
  }
}

// Enable stdin for user input
process.stdin.resume();
process.stdin.setEncoding('utf8');

console.log(`
DNWbus Registration Flow - Auto Login Capture
============================================

This script will:
1. Create a new account
2. Pause for you to verify the email
3. Automatically login after verification
4. Capture screenshots of the full registration flow

Starting...
`);

captureRegistrationFlow().catch(console.error);