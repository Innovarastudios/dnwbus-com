import { chromium } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, '../../screenshots/registration-flow');

// Test credentials - you'll need to update these with a valid test account
const TEST_EMAIL = process.env.TEST_EMAIL || 'test@example.com';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'E2ETest123!';

async function ensureDirectories() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
}

async function captureScreenshot(page: any, filename: string, fullPage = false) {
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`✓ Captured: ${filename}`);
  return filename;
}

async function loginAndCapture() {
  await ensureDirectories();
  
  const browser = await chromium.launch({ 
    headless: false, // Show browser for debugging
    slowMo: 1000
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();
  
  try {
    console.log('🚀 Starting login and capture flow...\n');

    // 1. Go to login page
    console.log('📸 Navigating to login page...');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
    await captureScreenshot(page, '00-login-page.png');
    
    // 2. Fill login form
    console.log('📝 Logging in with test account...');
    await page.fill('input[type="email"]', TEST_EMAIL);
    await page.fill('input[type="password"]', TEST_PASSWORD);
    await captureScreenshot(page, '00-login-filled.png');
    
    // 3. Submit login
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // 4. Check if login was successful
    if (page.url().includes('portal')) {
      console.log('✅ Login successful!');
      await captureScreenshot(page, '00-portal-home.png');
      
      // 5. Navigate to registration
      console.log('📸 Navigating to registration...');
      await page.goto(`${BASE_URL}/portal/register/parent-info`);
      await page.waitForLoadState('networkidle');
      await captureScreenshot(page, '01-parent-info.png', true);
      
      // Continue with registration flow...
      console.log('✅ Ready to capture registration flow!');
      console.log('The browser window will remain open for manual testing.');
      console.log('Press Ctrl+C to close when done.');
      
      // Keep browser open for manual interaction
      await new Promise(() => {});
      
    } else {
      console.log('❌ Login failed. Please check credentials.');
      await captureScreenshot(page, '00-login-failed.png');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

console.log(`
Test Login and Capture Script
============================

This script will:
1. Login with test credentials
2. Navigate to registration
3. Keep browser open for manual testing

Test Email: ${TEST_EMAIL}
Test Password: ${TEST_PASSWORD}

You can set different credentials with:
TEST_EMAIL=your@email.com TEST_PASSWORD=yourpassword npm run script

Starting...
`);

loginAndCapture().catch(console.error);