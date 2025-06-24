import { chromium } from '@playwright/test';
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

async function captureScreenshot(page: any, filename: string, fullPage = false) {
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`✓ Captured: ${filename}`);
  return filename;
}

async function captureRegistrationInteractive() {
  await ensureDirectories();
  
  const browser = await chromium.launch({ 
    headless: false, // Show browser
    slowMo: 1000
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();
  
  try {
    console.log('🚀 Starting interactive registration capture...\n');
    console.log(`📧 Test email: ${TEST_EMAIL}`);
    console.log(`🔑 Test password: ${TEST_PASSWORD}\n`);

    // Option 1: Try direct registration link
    console.log('📸 Option 1: Trying direct registration link...');
    await page.goto(`${BASE_URL}/portal/register`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Check current URL
    console.log(`📍 Current URL: ${page.url()}`);
    
    if (page.url().includes('login')) {
      console.log('🔐 Redirected to login page');
      await captureScreenshot(page, '00-login-redirect.png');
      
      // Option 2: Try parent-info directly
      console.log('\n📸 Option 2: Trying parent-info direct link...');
      await page.goto(`${BASE_URL}/portal/register/parent-info`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      console.log(`📍 Current URL: ${page.url()}`);
      
      if (page.url().includes('login')) {
        console.log('🔐 Still on login page. Registration requires authentication.');
        console.log('\n⚠️  You need to create a new account first:');
        console.log(`📧 Email: ${TEST_EMAIL}`);
        console.log(`🔑 Password: ${TEST_PASSWORD}`);
        console.log('\n1. Click "Sign up" or "Create account" link');
        console.log('2. Enter the email and password shown above');
        console.log('3. Complete the signup process');
        console.log('4. Once logged in, the script will continue automatically.\n');
        
        // Wait for user to manually authenticate
        console.log('Waiting for authentication...');
        await page.waitForURL((url) => !url.includes('login'), { timeout: 300000 }); // 5 min timeout
        console.log('✅ Authentication detected! Continuing...');
      }
    }
    
    // If we got past login, navigate to registration
    if (!page.url().includes('register')) {
      console.log('📸 Navigating to registration...');
      await page.goto(`${BASE_URL}/portal/register/parent-info`);
      await page.waitForLoadState('networkidle');
    }
    
    // Ensure we're on localhost if redirected to production
    if (!page.url().includes('localhost') && BASE_URL.includes('localhost')) {
      console.log('🔄 Redirected to production, navigating back to localhost...');
      const localUrl = page.url().replace(/https?:\/\/[^\/]+/, BASE_URL);
      await page.goto(localUrl);
      await page.waitForLoadState('networkidle');
    }
    
    console.log('\n✅ Ready to capture registration flow!');
    console.log('📸 Starting screenshot capture...\n');
    
    // Capture parent info
    await captureScreenshot(page, '01-parent-info-empty.png', true);
    
    console.log('📝 Please fill out the parent info form and click Next');
    console.log('The script will automatically continue when you navigate to the next step.\n');
    
    // Wait for navigation to student info
    await page.waitForURL((url) => url.includes('student'), { timeout: 300000 });
    await page.waitForTimeout(1000);
    await captureScreenshot(page, '03-student-info-empty.png', true);
    
    console.log('📝 Please fill out the student info form and click Next\n');
    
    // Continue capturing as user progresses
    const steps = [
      { urlPattern: 'door-to-door', filename: '05-door-to-door.png', name: 'Door-to-Door' },
      { urlPattern: 'terms', filename: '06-terms-conditions.png', name: 'Terms & Conditions' },
      { urlPattern: 'payment', filename: '08-payment-policy.png', name: 'Payment Policy' },
      { urlPattern: 'summary|review', filename: '09-order-summary.png', name: 'Order Summary' }
    ];
    
    for (const step of steps) {
      console.log(`⏳ Waiting for ${step.name} step...`);
      await page.waitForURL((url) => new RegExp(step.urlPattern).test(url), { timeout: 300000 });
      await page.waitForTimeout(1000);
      await captureScreenshot(page, step.filename, true);
      console.log(`✅ Captured ${step.name}\n`);
    }
    
    console.log('\n🎉 Registration flow capture complete!');
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log('\nPress Ctrl+C to close the browser when ready.');
    
    // Keep browser open
    await new Promise(() => {});
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

console.log(`
DNWbus Registration Flow - Interactive Capture
=============================================

This script will:
1. Open a browser window
2. Navigate to the registration page
3. Let you manually handle authentication if needed
4. Capture screenshots as you progress through the flow

Starting...
`);

captureRegistrationInteractive().catch(console.error);