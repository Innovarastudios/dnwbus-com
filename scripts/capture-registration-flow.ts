import { chromium } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = 'http://localhost:3000';
const SCREENSHOT_DIR = './screenshots';
const OUTPUT_DIR = './docs/registration-flow';

interface ScreenshotStep {
  name: string;
  description: string;
  path: string;
  actions?: () => Promise<void>;
}

async function captureRegistrationFlow() {
  // Ensure directories exist
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();

  const screenshots: ScreenshotStep[] = [];
  const timestamp = new Date().toISOString().split('T')[0];

  try {
    console.log('Starting registration flow capture...');

    // 1. Homepage
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    const homepageFile = `01-homepage.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, homepageFile), fullPage: true });
    screenshots.push({
      name: 'Homepage',
      description: 'Landing page with registration CTA',
      path: homepageFile
    });

    // 2. Login/Register page
    await page.click('text=Register');
    await page.waitForLoadState('networkidle');
    const loginFile = `02-login-register.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, loginFile) });
    screenshots.push({
      name: 'Login/Register',
      description: 'User authentication page',
      path: loginFile
    });

    // 3. Create account
    await page.click('text=Don\'t have an account? Register');
    await page.fill('input[name="email"]', `test.parent+${Date.now()}@example.com`);
    await page.fill('input[name="password"]', 'TestPassword123!');
    const registerFile = `03-create-account.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, registerFile) });
    screenshots.push({
      name: 'Create Account',
      description: 'New parent account creation',
      path: registerFile
    });

    // Submit registration (this might need email verification)
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);

    // Navigate to portal/registration
    await page.goto(`${BASE_URL}/portal/registration`);
    await page.waitForLoadState('networkidle');

    // 4. Parent Info Step
    const parentInfoFile = `04-parent-info.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, parentInfoFile), fullPage: true });
    screenshots.push({
      name: 'Parent Information',
      description: 'Parent/guardian contact details form',
      path: parentInfoFile
    });

    // Fill parent info
    await page.fill('input[name="firstName"]', 'Test');
    await page.fill('input[name="lastName"]', 'Parent');
    await page.fill('input[name="phone"]', '555-123-4567');
    await page.fill('input[name="address"]', '123 Test Street');
    await page.fill('input[name="city"]', 'Toronto');
    await page.fill('input[name="postalCode"]', 'M1M 1M1');
    
    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 5. Student Info Step
    const studentInfoFile = `05-student-info.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, studentInfoFile), fullPage: true });
    screenshots.push({
      name: 'Student Information',
      description: 'Student details and school selection',
      path: studentInfoFile
    });

    // Fill student info
    await page.fill('input[name="students.0.firstName"]', 'Test');
    await page.fill('input[name="students.0.lastName"]', 'Student');
    await page.fill('input[name="students.0.dateOfBirth"]', '2015-01-01');
    await page.selectOption('select[name="students.0.grade"]', '3');
    
    // Add second student button (if exists)
    const addStudentButton = await page.$('button:has-text("Add Another Student")');
    if (addStudentButton) {
      const multiStudentFile = `05b-multiple-students.png`;
      await addStudentButton.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, multiStudentFile), fullPage: true });
      screenshots.push({
        name: 'Multiple Students',
        description: 'Adding multiple children to registration',
        path: multiStudentFile
      });
    }

    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 6. Route Selection
    const routeSelectionFile = `06-route-selection.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, routeSelectionFile), fullPage: true });
    screenshots.push({
      name: 'Route Selection',
      description: 'School and bus route selection',
      path: routeSelectionFile
    });

    // Select school and route (adjust selectors as needed)
    const schoolSelect = await page.$('select[name*="school"]');
    if (schoolSelect) {
      await schoolSelect.selectOption({ index: 1 });
      await page.waitForTimeout(500);
    }

    const routeOption = await page.$('input[type="radio"][name*="route"]');
    if (routeOption) {
      await routeOption.click();
      await page.waitForTimeout(500);
    }

    // 7. Door-to-Door Option
    const doorToDoorExists = await page.$('text=Door-to-Door Service');
    if (doorToDoorExists) {
      const doorToDoorFile = `07-door-to-door.png`;
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, doorToDoorFile), fullPage: true });
      screenshots.push({
        name: 'Door-to-Door Service',
        description: 'Optional door-to-door service selection',
        path: doorToDoorFile
      });
    }

    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 8. Schedule Review
    const scheduleFile = `08-schedule-review.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, scheduleFile), fullPage: true });
    screenshots.push({
      name: 'Schedule Review',
      description: 'Review selected routes and times',
      path: scheduleFile
    });

    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 9. Order Summary
    const orderSummaryFile = `09-order-summary.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, orderSummaryFile), fullPage: true });
    screenshots.push({
      name: 'Order Summary',
      description: 'Pricing breakdown and total cost',
      path: orderSummaryFile
    });

    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 10. Terms & Conditions
    const termsFile = `10-terms-conditions.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, termsFile), fullPage: true });
    screenshots.push({
      name: 'Terms & Conditions',
      description: 'Service agreement and policies',
      path: termsFile
    });

    // Check consent boxes
    const consentBoxes = await page.$$('input[type="checkbox"]');
    for (const box of consentBoxes) {
      await box.click();
    }

    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 11. Payment Policy
    const paymentPolicyFile = `11-payment-policy.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, paymentPolicyFile), fullPage: true });
    screenshots.push({
      name: 'Payment Policy',
      description: 'Payment terms and methods',
      path: paymentPolicyFile
    });

    await page.click('button:has-text("Next")');
    await page.waitForTimeout(1000);

    // 12. Final Review
    const finalReviewFile = `12-final-review.png`;
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, finalReviewFile), fullPage: true });
    screenshots.push({
      name: 'Final Review',
      description: 'Complete registration summary before submission',
      path: finalReviewFile
    });

    // Mobile screenshots
    console.log('\nCapturing mobile views...');
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 667 },
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
    });
    const mobilePage = await mobileContext.newPage();

    // Mobile homepage
    await mobilePage.goto(BASE_URL);
    await mobilePage.waitForLoadState('networkidle');
    const mobileHomeFile = `13-mobile-homepage.png`;
    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, mobileHomeFile), fullPage: true });
    screenshots.push({
      name: 'Mobile Homepage',
      description: 'Homepage on mobile device',
      path: mobileHomeFile
    });

    // Mobile registration form
    await mobilePage.goto(`${BASE_URL}/portal/registration`);
    await mobilePage.waitForLoadState('networkidle');
    const mobileFormFile = `14-mobile-registration.png`;
    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, mobileFormFile), fullPage: true });
    screenshots.push({
      name: 'Mobile Registration',
      description: 'Registration form on mobile device',
      path: mobileFormFile
    });

    await mobileContext.close();

    // Generate markdown report
    await generateMarkdownReport(screenshots, timestamp);

    console.log(`\n✅ Screenshots captured successfully!`);
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(`📄 Report saved to: ${OUTPUT_DIR}/registration-flow-${timestamp}.md`);

  } catch (error) {
    console.error('Error capturing screenshots:', error);
  } finally {
    await browser.close();
  }
}

async function generateMarkdownReport(screenshots: ScreenshotStep[], timestamp: string) {
  const markdown = `# DNWbus Registration Flow Screenshots
Generated: ${new Date().toLocaleString()}

## Overview
This document contains screenshots of the complete registration flow for the DNWbus system, captured automatically for review and feedback.

## Registration Steps

${screenshots.map((screenshot, index) => `
### ${index + 1}. ${screenshot.name}
${screenshot.description}

![${screenshot.name}](../${SCREENSHOT_DIR}/${screenshot.path})

---`).join('\n')}

## Notes for Review

### Desktop Experience
- Steps 1-12 show the complete registration flow on desktop (1280x800)
- Pay attention to form layouts, validation messages, and navigation

### Mobile Experience  
- Steps 13-14 show mobile responsive views (375x667)
- Check for any layout issues or usability concerns

### Key Areas for Feedback
1. **User Flow**: Is the progression logical and clear?
2. **Form Fields**: Are we collecting all necessary information?
3. **Pricing Display**: Is the cost breakdown clear and accurate?
4. **Terms & Policies**: Is the consent process appropriate?
5. **Mobile Usability**: Any concerns with the mobile experience?

## Next Steps
Please review these screenshots and provide feedback on:
- Any missing information or steps
- UI/UX improvements needed
- Business logic clarifications
- Priority fixes before launch
`;

  await fs.writeFile(
    path.join(OUTPUT_DIR, `registration-flow-${timestamp}.md`),
    markdown
  );
}

// Run the script
captureRegistrationFlow().catch(console.error);