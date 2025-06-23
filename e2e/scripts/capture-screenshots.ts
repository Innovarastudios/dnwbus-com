import { chromium, Browser, Page, BrowserContext } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const SCREENSHOT_DIR = path.join(__dirname, '../../screenshots');
const OUTPUT_DIR = path.join(__dirname, '../../docs/registration-flow');

async function ensureDirectories() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
}

async function captureScreenshot(page: Page, filename: string, fullPage = false) {
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`✓ Captured: ${filename}`);
  return filename;
}

async function captureRegistrationFlow() {
  await ensureDirectories();
  
  const browser = await chromium.launch({ 
    headless: false, // Set to true for headless mode
    slowMo: 1000 // Slow down actions by 1 second for visibility
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();
  const screenshots: Array<{name: string, description: string, file: string}> = [];
  
  try {
    console.log('🚀 Starting registration flow capture...\n');

    // 1. Homepage
    console.log('📸 Capturing homepage...');
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    screenshots.push({
      name: 'Homepage',
      description: 'Landing page with registration call-to-action',
      file: await captureScreenshot(page, '01-homepage.png', true)
    });

    // 2. Try to find and click Register button
    console.log('📸 Navigating to registration...');
    
    // Look for Sign In button in the header
    try {
      await page.click('text="Log in"', { timeout: 5000 });
      await page.waitForURL('**/login', { timeout: 5000 });
      await page.waitForLoadState('networkidle');
    } catch (e) {
      console.log('⚠️  Could not find Log in button, navigating directly...');
      await page.goto(`${BASE_URL}/login`);
      await page.waitForLoadState('networkidle');
    }
    
    // Wait a bit more to ensure page is fully loaded
    await page.waitForTimeout(2000);
    
    screenshots.push({
      name: 'Login/Register Page',
      description: 'Authentication page for parents',
      file: await captureScreenshot(page, '02-login-register.png')
    });

    // 3. Try to switch to register mode
    console.log('📸 Capturing registration form...');
    try {
      // Look for the register link
      await page.click('text="Don\'t have an account? Register"', { timeout: 3000 });
      await page.waitForTimeout(2000); // Wait for form transition
    } catch (e) {
      console.log('⚠️  Register toggle not found, trying alternative...');
      try {
        await page.click('a:has-text("Register")', { timeout: 2000 });
        await page.waitForTimeout(2000);
      } catch (e2) {
        console.log('⚠️  Could not switch to register mode');
      }
    }
    
    screenshots.push({
      name: 'Create Account',
      description: 'New parent account creation form',
      file: await captureScreenshot(page, '03-create-account.png')
    });

    // 4. Navigate directly to registration form
    console.log('📸 Navigating to registration form...');
    await page.goto(`${BASE_URL}/portal/registration`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // Extra wait for any redirects
    
    // Check if we're redirected to login
    if (page.url().includes('login')) {
      console.log('ℹ️  Redirected to login, registration requires authentication');
      screenshots.push({
        name: 'Registration Requires Login',
        description: 'Registration requires user to be logged in',
        file: await captureScreenshot(page, '04-registration-auth-required.png')
      });
    } else {
      screenshots.push({
        name: 'Parent Information',
        description: 'Parent/guardian contact information form',
        file: await captureScreenshot(page, '04-parent-info.png', true)
      });
    }

    // 5. Mobile views
    console.log('\n📱 Capturing mobile views...');
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 667 },
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
    });
    const mobilePage = await mobileContext.newPage();

    await mobilePage.goto(BASE_URL);
    await mobilePage.waitForLoadState('networkidle');
    screenshots.push({
      name: 'Mobile Homepage',
      description: 'Homepage responsive view on mobile device',
      file: await captureScreenshot(mobilePage, '10-mobile-homepage.png', true)
    });

    await mobilePage.goto(`${BASE_URL}/portal/registration`);
    await mobilePage.waitForLoadState('networkidle');
    screenshots.push({
      name: 'Mobile Registration',
      description: 'Registration form responsive view on mobile',
      file: await captureScreenshot(mobilePage, '11-mobile-registration.png', true)
    });

    await mobileContext.close();

    // Generate report
    await generateReport(screenshots);
    
    console.log('\n✅ Screenshot capture complete!');
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(`📄 Report saved to: ${OUTPUT_DIR}/registration-flow-review.md`);
    
  } catch (error) {
    console.error('❌ Error during capture:', error);
  } finally {
    await browser.close();
  }
}

async function generateReport(screenshots: Array<{name: string, description: string, file: string}>) {
  const timestamp = new Date().toISOString().split('T')[0];
  const markdown = `# DNWbus Registration Flow Review
Generated: ${new Date().toLocaleString()}

## Overview
This document contains screenshots of the DNWbus registration system for review and feedback.

## Important Notes
- The registration flow requires user authentication
- Some steps may not be fully captured if login is required
- Mobile responsive views are included at the end

## Screenshots

${screenshots.map((item, index) => `
### ${index + 1}. ${item.name}
${item.description}

![${item.name}](../../screenshots/${item.file})
`).join('\n')}

## Review Questions

### User Experience
1. Is the registration flow clear and intuitive?
2. Are the form fields appropriate and well-labeled?
3. Is the mobile experience acceptable?

### Business Logic
1. Are we collecting all necessary information?
2. Is the pricing structure clear?
3. Are terms and conditions properly presented?

### Technical Issues
1. Any visual bugs or layout issues?
2. Error messages clear and helpful?
3. Loading states appropriate?

## Next Steps
1. Review screenshots and provide feedback
2. Prioritize any issues found
3. Confirm readiness for launch

---
*Generated by automated screenshot capture script*
`;

  await fs.writeFile(
    path.join(OUTPUT_DIR, 'registration-flow-review.md'),
    markdown
  );
}

// Add instructions
console.log(`
DNWbus Registration Screenshot Capture
=====================================

This script will capture screenshots of the registration flow.

Requirements:
- Dev server running at ${BASE_URL}
- Playwright will open a browser window (not headless)

Press Ctrl+C to cancel, or wait to continue...
`);

// Run after a short delay
setTimeout(() => {
  captureRegistrationFlow().catch(console.error);
}, 2000);