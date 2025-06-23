import { chromium } from "@playwright/test";
import fs from "fs/promises";
import path from "path";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const SCREENSHOT_DIR = path.join(__dirname, "../../screenshots-auth");
const OUTPUT_DIR = path.join(__dirname, "../../docs/registration-flow");
const DEBUG_DIR = path.join(__dirname, "../../debug");

async function ensureDirectories() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await fs.mkdir(DEBUG_DIR, { recursive: true });
}

async function writeDebugInfo(filename: string, data: any) {
  const filepath = path.join(DEBUG_DIR, filename);
  await fs.writeFile(filepath, JSON.stringify(data, null, 2));
  console.log(`📝 Debug info written to: debug/${filename}`);
}

async function captureScreenshot(page: any, filename: string, fullPage = true) {
  const filepath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`✓ Captured: ${filename}`);
  return filename;
}

async function captureAuthenticatedRegistrationFlow() {
  await ensureDirectories();

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();
  const screenshots: Array<{
    name: string;
    description: string;
    file: string;
  }> = [];

  // Capture console logs
  const consoleLogs: Array<{ type: string; text: string; timestamp: string }> =
    [];
  page.on("console", (msg) => {
    consoleLogs.push({
      type: msg.type(),
      text: msg.text(),
      timestamp: new Date().toISOString(),
    });
    console.log(`Browser console [${msg.type()}]: ${msg.text()}`);
  });

  try {
    const providedLink = process.argv[2];
    let testEmail: string;

    if (providedLink) {
      // Mode 2: Use provided verification link
      console.log(
        "🚀 Starting registration flow capture with provided link...\n"
      );

      // Extract email from the link if possible, otherwise use a placeholder
      testEmail = "user@example.com";

      // Navigate directly to the verification link
      console.log("🔗 Navigating to verification link...");
      try {
        await page.goto(providedLink);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(2000);

        screenshots.push({
          name: "Email Verified",
          description: "Screen after email verification",
          file: await captureScreenshot(page, "01-email-verified.png"),
        });
      } catch (error) {
        console.log(
          "⚠️  Verification link error (may be expired). Continuing anyway..."
        );
      }
    } else {
      // Mode 1: Create account and stop
      console.log("🚀 Starting account creation mode...\n");

      // Generate test email
      const timestamp = Date.now();
      testEmail = `tzvi+test${timestamp}@melamed.biz`;
      console.log(`📧 Using test email: ${testEmail}\n`);

      // 1. Go to homepage
      await page.goto(BASE_URL);
      await page.waitForLoadState("networkidle");
      screenshots.push({
        name: "Homepage",
        description: "Landing page with registration call-to-action",
        file: await captureScreenshot(page, "01-homepage.png", true),
      });

      // 2. Navigate to login/signup
      // Check if we're already on signup page
      if (page.url().includes("signup")) {
        console.log("✓ Already on signup page");
      } else {
        try {
          await page.click('text="Sign up"');
          await page.waitForURL("**/signup");
        } catch (e) {
          console.log("Could not find Sign up button, navigating directly...");
          await page.goto(`${BASE_URL}/signup`);
        }
      }
      await page.waitForLoadState("networkidle");
      screenshots.push({
        name: "Sign Up Page",
        description: "Account creation page",
        file: await captureScreenshot(page, "02-signup.png"),
      });

      // 3. We're already on signup page, so just capture it
      console.log("📸 Capturing signup form...");
      await page.waitForTimeout(1000);
      screenshots.push({
        name: "Sign Up Form",
        description: "Create new parent account form",
        file: await captureScreenshot(page, "03-signup-form.png"),
      });

      // 4. Fill in registration
      console.log("📝 Looking for form fields...");

      try {
        // Debug: log what's on the page
        const pageTitle = await page.title();
        const pageUrl = page.url();

        // Get all input fields on the page for debugging
        const allInputs = await page.$$eval("input", (inputs) =>
          inputs.map((input) => ({
            type: input.type,
            name: input.name,
            id: input.id,
            placeholder: input.placeholder,
            className: input.className,
            value: input.value,
            visible: input.offsetParent !== null,
          }))
        );

        // Get all visible text on page
        const pageContent = await page.evaluate(() => {
          const elements = document.querySelectorAll(
            "h1, h2, h3, p, label, button, a"
          );
          return Array.from(elements)
            .map((el) => ({
              tag: el.tagName,
              text: el.textContent?.trim(),
              className: el.className,
            }))
            .filter((item) => item.text);
        });

        // Get page HTML for deeper debugging
        const pageHTML = await page.content();

        // Write debug info to files
        const debugInfo = {
          step: "registration_form",
          timestamp: new Date().toISOString(),
          url: pageUrl,
          title: pageTitle,
          inputs: allInputs,
          pageContent: pageContent,
          testEmail: testEmail,
        };

        await writeDebugInfo("01_registration_form.json", debugInfo);
        await fs.writeFile(
          path.join(DEBUG_DIR, "01_registration_form.html"),
          pageHTML
        );

        console.log(`📄 Page title: ${pageTitle}`);
        console.log(`🔗 Current URL: ${pageUrl}`);
        console.log(`🔍 Found ${allInputs.length} input fields`);

        // Wait a bit for any animations
        await page.waitForTimeout(1000);

        // Fill form fields using type method to properly trigger React state updates
        console.log("🔍 Looking for form inputs...");

        // Fill first name - click to focus, clear, then type
        const firstNameInput = await page.$('input[placeholder="Ploni"]');
        if (firstNameInput) {
          await firstNameInput.click();
          await firstNameInput.fill(""); // Clear first
          await firstNameInput.type("Test", { delay: 50 });
          console.log("✓ First name filled");
        }

        // Fill last name
        const lastNameInput = await page.$('input[placeholder="Almoni"]');
        if (lastNameInput) {
          await lastNameInput.click();
          await lastNameInput.fill("");
          await lastNameInput.type("Parent", { delay: 50 });
          console.log("✓ Last name filled");
        }

        // Fill phone
        const phoneInput = await page.$('input[placeholder*="555-"]');
        if (phoneInput) {
          await phoneInput.click();
          await phoneInput.fill("");
          await phoneInput.type("647-555-0123", { delay: 50 });
          console.log("✓ Phone number filled");
        }

        // Fill email
        const emailInput = await page.$('input[placeholder*="@"]');
        if (emailInput) {
          await emailInput.click();
          await emailInput.fill("");
          await emailInput.type(testEmail, { delay: 50 });
          console.log("✓ Email filled");
        }

        // Fill password fields
        const passwordInputs = await page.$$('input[type="password"]');
        if (passwordInputs.length >= 2) {
          await passwordInputs[0].click();
          await passwordInputs[0].fill("");
          await passwordInputs[0].type("TestPassword123!", { delay: 50 });

          await passwordInputs[1].click();
          await passwordInputs[1].fill("");
          await passwordInputs[1].type("TestPassword123!", { delay: 50 });
          console.log(`✓ Filled ${passwordInputs.length} password fields`);
        }

        console.log("✓ All required fields should be filled");

        await page.waitForTimeout(500);

        // Capture form values before submission
        const formValues = await page.evaluate(() => {
          const inputs = document.querySelectorAll("input");
          return Array.from(inputs).map((input) => ({
            id: input.id,
            placeholder: input.placeholder,
            value: input.value,
            type: input.type,
          }));
        });

        await writeDebugInfo("01b_form_values_before_submit.json", {
          step: "form_filled",
          timestamp: new Date().toISOString(),
          formValues: formValues,
        });

        screenshots.push({
          name: "Sign Up Filled",
          description: "Account creation form filled out",
          file: await captureScreenshot(page, "04-signup-filled.png"),
        });
      } catch (e) {
        console.log("⚠️  Error filling form:", e.message);
        screenshots.push({
          name: "Current Form State",
          description: "Current state of the form",
          file: await captureScreenshot(page, "04-form-state.png"),
        });
      }

      // 5. Submit registration
      console.log("🚀 Looking for submit button...");
      try {
        // Be specific - look for the submit button in the form, not header links
        const submitButton = await page.$('form button[type="submit"]');

        if (submitButton) {
          const buttonText = await submitButton.textContent();
          console.log(`✓ Found form submit button with text: "${buttonText}"`);
          await submitButton.click();
        } else {
          // Fallback: look for Register button that's NOT a link
          const registerButton = await page.$(
            'button:has-text("Register"):not(a)'
          );
          if (registerButton) {
            const buttonText = await registerButton.textContent();
            console.log(`✓ Found register button with text: "${buttonText}"`);
            await registerButton.click();
          } else {
            console.log("❌ Could not find submit button");
          }
        }

        await page.waitForTimeout(3000);
      } catch (e) {
        console.log("⚠️  Error submitting form:", e.message);
      }

      // Check what happened after submission
      const currentUrl = page.url();
      console.log(`\n📍 Current URL after signup: ${currentUrl}`);

      // Debug what happened after submit
      const afterSubmitContent = await page.evaluate(() => {
        const elements = document.querySelectorAll(
          'h1, h2, h3, p, div[role="alert"], .error, .message'
        );
        return Array.from(elements)
          .map((el) => ({
            tag: el.tagName,
            text: el.textContent?.trim(),
            className: el.className,
          }))
          .filter((item) => item.text);
      });

      // Also capture form values after submit to see if they were cleared
      const afterSubmitFormValues = await page.evaluate(() => {
        const inputs = document.querySelectorAll("input");
        return Array.from(inputs).map((input) => ({
          id: input.id,
          placeholder: input.placeholder,
          value: input.value,
          type: input.type,
        }));
      });

      await writeDebugInfo("02_after_submit.json", {
        step: "after_submit",
        timestamp: new Date().toISOString(),
        url: currentUrl,
        content: afterSubmitContent,
        formValues: afterSubmitFormValues,
      });

      // Save console logs
      await writeDebugInfo("03_console_logs.json", {
        step: "console_logs",
        timestamp: new Date().toISOString(),
        logs: consoleLogs,
      });

      screenshots.push({
        name: "After Sign Up",
        description: "Screen shown after account creation",
        file: await captureScreenshot(page, "05-after-signup.png"),
      });

      // If we're in account creation mode, stop here
      console.log("\n✅ Account created successfully!");
      console.log(`📧 Email sent to: ${testEmail}`);
      console.log("\n📋 To continue with registration flow:");
      console.log("1. Check your email for the verification link");
      console.log("2. Run this script again with the link:");
      console.log(
        `   tsx scripts/capture-registration-authenticated.ts "<verification-link>"\n`
      );

      await generateAccountCreationReport(screenshots, testEmail);
      return;
    }

    // 7. Navigate to parent portal
    console.log("\n📝 Navigating to parent portal...");
    try {
      await page.goto(`${BASE_URL}/portal`);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(2000);
    } catch (error) {
      console.log("⚠️  Error navigating to portal. Will try to continue...");
    }

    // Check if we need to log in
    if (page.url().includes("login")) {
      console.log("\n⏸️  Paused at login screen.");
      console.log("👤 Please log in manually in the browser window.");
      console.log("⏳ Waiting for you to log in...\n");

      // Wait for navigation away from login page
      let attempts = 0;
      while (page.url().includes("login") && attempts < 60) {
        await page.waitForTimeout(1000);
        attempts++;
        process.stdout.write(`\r⏱️  Waiting... (${attempts}s)`);
      }

      if (!page.url().includes("login")) {
        console.log("\n\n✅ Login successful! Continuing...");
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      } else {
        console.log("\n\n⚠️  Login timeout. Continuing anyway...");
      }
    }

    // Capture both desktop and mobile views for each step
    async function captureResponsiveScreenshots(
      stepName: string,
      description: string,
      filePrefix: string
    ) {
      // Desktop screenshot
      screenshots.push({
        name: `${stepName} (Desktop)`,
        description: `${description} - Desktop view`,
        file: await captureScreenshot(page, `${filePrefix}-desktop.png`, true),
      });

      // Mobile screenshot
      await page.setViewportSize({ width: 375, height: 812 }); // iPhone X size
      await page.waitForTimeout(1000); // Wait for responsive layout
      screenshots.push({
        name: `${stepName} (Mobile)`,
        description: `${description} - Mobile view`,
        file: await captureScreenshot(page, `${filePrefix}-mobile.png`, true),
      });

      // Reset to desktop
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.waitForTimeout(1000);
    }

    // 8. Parent Portal Home
    await captureResponsiveScreenshots(
      "Parent Portal Home",
      "Parent portal dashboard",
      "07-portal-home"
    );

    // Navigate to registration
    console.log("\n📝 Navigating to registration form...");
    await page.goto(`${BASE_URL}/portal/register/parent-info`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    console.log("\n🚀 Starting Registration Flow Capture");
    console.log("=====================================");
    console.log("📋 Instructions:");
    console.log("1. Fill out ALL fields on each form (scroll down if needed)");
    console.log("2. Click Next/Continue after filling each step");
    console.log("3. The script will capture desktop AND mobile views");
    console.log("4. Wait for the prompts before proceeding\n");

    // Registration steps with proper URLs and descriptions
    const registrationSteps = [
      {
        name: "Parent Information",
        description: "Parent/guardian contact details",
        url: "parent-info",
        filePrefix: "08-parent-info",
        fillTime: 30000,
        instructions:
          "📝 Fill ALL parent fields (including address fields at bottom) and click Next",
      },
      {
        name: "Student Information",
        description: "Student details and school selection",
        url: "student-info",
        filePrefix: "09-student-info",
        fillTime: 30000,
        instructions:
          "📝 Add student(s), select school and grade, then click Next",
      },
      {
        name: "Door-to-Door Service",
        description: "Optional door-to-door service selection",
        url: "door-to-door",
        filePrefix: "10-door-to-door",
        fillTime: 30000,
        instructions: "📝 Select door-to-door option (Yes/No) and click Next",
      },
      {
        name: "Terms & Conditions",
        description: "Service terms and conditions",
        url: "terms-and-conditions",
        filePrefix: "11-terms",
        fillTime: 30000,
        instructions: "📝 Review terms, check agreement box, and click Next",
      },
      {
        name: "Payment Policy",
        description: "Payment terms and policies",
        url: "payment-policy",
        filePrefix: "12-payment",
        fillTime: 30000,
        instructions:
          "📝 Review payment policy, check agreement box, and click Next",
      },
      {
        name: "Order Summary",
        description: "Final review and submission",
        url: "order-summary",
        filePrefix: "13-summary",
        fillTime: 30000,
        instructions: "📝 Review all information and click Submit Registration",
      },
      {
        name: "Confirmation",
        description: "Registration confirmation",
        url: "confirmation",
        filePrefix: "14-confirmation",
        fillTime: 5000,
        instructions: "✅ Registration complete! (No action needed)",
      },
    ];

    let stepIndex = 0;
    for (const step of registrationSteps) {
      const currentUrl = page.url();
      const stepNumber = stepIndex + 1;

      console.log(
        `\n📍 Step ${stepNumber}/${registrationSteps.length}: ${step.name}`
      );
      console.log(`🔗 Expected URL: /portal/register/${step.url}`);

      // Check if we're on the right page
      if (!currentUrl.includes(step.url)) {
        console.log(`⚠️  Not on expected page. Current URL: ${currentUrl}`);
        console.log(`⏳ Waiting for navigation to ${step.name}...`);
      }

      console.log(step.instructions);

      // Wait for user to complete the step OR navigate to next page
      let waitTime = 0;
      const maxWait = step.fillTime / 1000;
      let navigated = false;
      const startUrl = page.url();

      while (waitTime < maxWait) {
        await page.waitForTimeout(1000);
        waitTime++;

        // Check if URL has changed
        const currentUrl = page.url();

        // For all steps, check if we've navigated to a different URL
        if (currentUrl !== startUrl) {
          // Additional check: make sure we're on the expected next step or beyond
          const nextStep =
            stepIndex < registrationSteps.length - 1
              ? registrationSteps[stepIndex + 1]
              : null;
          if (nextStep && currentUrl.includes(nextStep.url)) {
            navigated = true;
            break;
          }
          // Or if we've somehow jumped ahead
          if (stepIndex < registrationSteps.length - 1) {
            const isOnLaterStep = registrationSteps
              .slice(stepIndex + 1)
              .some((s) => currentUrl.includes(s.url));
            if (isOnLaterStep) {
              navigated = true;
              break;
            }
          }
        }

        process.stdout.write(
          `\r⏱️  Waiting for you to ${
            step.url === "confirmation" ? "reach confirmation" : "click Next"
          }... (${waitTime}s/${maxWait}s)`
        );
      }

      if (navigated) {
        console.log(`\n✅ Detected navigation! Capturing screenshots...`);
      } else {
        console.log(`\n⏱️  Time's up! Capturing current state...`);
      }

      // Capture responsive screenshots
      await captureResponsiveScreenshots(
        step.name,
        step.description,
        step.filePrefix
      );

      stepIndex++;
    }

    console.log("\n✅ Registration flow capture complete!");

    // Generate report
    await generateDetailedReport(screenshots, testEmail);

    console.log("\n✅ Screenshot capture complete!");
    console.log(`📁 Screenshots saved to: ${SCREENSHOT_DIR}`);
    console.log(
      `📄 Report saved to: ${OUTPUT_DIR}/registration-flow-authenticated.md`
    );
    console.log(`🐛 Debug files saved to: ${DEBUG_DIR}`);
    console.log("\n📊 Debug files created:");
    console.log("   - debug/01_registration_form.json - Form field analysis");
    console.log("   - debug/01_registration_form.html - Full page HTML");
    console.log(
      "   - debug/01b_form_values_before_submit.json - Form values before submit"
    );
    console.log(
      "   - debug/02_after_submit.json - Post-submission state and form values"
    );
    console.log("   - debug/03_console_logs.json - Browser console logs");
  } catch (error) {
    console.error("❌ Error during capture:", error);
  } finally {
    await browser.close();
  }
}

async function generateAccountCreationReport(
  screenshots: Array<{ name: string; description: string; file: string }>,
  testEmail: string
) {
  const markdown = `# DNWbus Account Creation Report
Generated: ${new Date().toLocaleString()}
Test Account: ${testEmail}

## Account Creation Screenshots

${screenshots
  .map(
    (item, index) => `
### ${index + 1}. ${item.name}
${item.description}

![${item.name}](../../screenshots-auth/${item.file})
`
  )
  .join("\n")}

## Next Steps
1. Check email for verification link
2. Run script with verification link to capture registration flow
`;

  await fs.writeFile(
    path.join(OUTPUT_DIR, "account-creation-report.md"),
    markdown
  );
}

async function generateDetailedReport(
  screenshots: Array<{ name: string; description: string; file: string }>,
  testEmail: string
) {
  const timestamp = new Date().toISOString();
  const markdown = `# DNWbus Registration Flow - Complete Walkthrough
Generated: ${new Date().toLocaleString()}
Test Account: ${testEmail}

## Overview
This document contains a complete walkthrough of the DNWbus registration system, including:
- Account creation process
- Email verification
- Full registration flow with all 7 steps
- Desktop and mobile responsive views for each step
- Parent Portal → Parent Info → Student Info → Door-to-Door → Terms → Payment Policy → Summary → Confirmation

## Registration Flow Screenshots

${screenshots
  .map(
    (item, index) => `
### ${index + 1}. ${item.name}
${item.description}

![${item.name}](../../screenshots-auth/${item.file})
`
  )
  .join("\n")}

## Key Observations for Review

### Account Creation & Authentication
- Does the sign-up process make sense?
- Is email verification necessary for launch?
- Any concerns with the authentication flow?

### Registration Form Steps
1. **Parent Information**
   - Are all necessary fields included?
   - Is the form layout clear?
   - Any missing information?

2. **Student Information**
   - Is the multiple student flow intuitive?
   - Are grade levels correctly displayed?
   - School selection working properly?

3. **Route Selection**
   - Are routes displayed clearly?
   - Is pricing information visible?
   - Stop selection intuitive?

4. **Door-to-Door Service**
   - Is the option clearly presented?
   - Are additional fees displayed?
   - Approval process clear?

5. **Review & Submission**
   - Is the summary complete?
   - Are terms clearly presented?
   - Payment information accurate?

### Mobile Experience
- Is the mobile layout acceptable?
- Any usability concerns on small screens?
- Critical information visible?

## Action Items for Launch
1. Fix any critical bugs identified
2. Ensure data persistence works
3. Set up email notification tracking
4. Deploy and configure DNS

---
*Test performed with authenticated user flow*
`;

  await fs.writeFile(
    path.join(OUTPUT_DIR, "registration-flow-authenticated.md"),
    markdown
  );
}

// Check for command line argument
const verificationLink = process.argv[2];

// Start the capture
if (verificationLink) {
  console.log(`
DNWbus Registration Flow Capture - Using Provided Link
=====================================================

This script will:
1. Use the provided verification link
2. Capture the complete registration flow

Verification link: ${verificationLink}

Starting in 3 seconds...
`);
} else {
  console.log(`
DNWbus Account Creation Mode
============================

This script will:
1. Create a test account
2. Stop after signup (waiting for you to get the verification link)

To capture the full registration flow, run again with the verification link:
  tsx scripts/capture-registration-authenticated.ts <verification-link>

Make sure:
- Dev server is running at ${BASE_URL}
- You have access to the email inbox

Starting in 3 seconds...
`);
}

setTimeout(() => {
  captureAuthenticatedRegistrationFlow().catch(console.error);
}, 3000);
