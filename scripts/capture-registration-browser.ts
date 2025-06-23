#!/usr/bin/env node

/**
 * Browser-based screenshot capture script
 * This script will guide you through the registration flow and capture screenshots
 */

console.log(`
📸 Registration Flow Screenshot Capture
=====================================

This script will help you capture screenshots of the registration flow.

Prerequisites:
1. Make sure the dev server is running (pnpm -F fe dev)
2. The site should be accessible at http://localhost:3000

Instructions:
1. Open your browser to http://localhost:3000
2. Follow the prompts below to capture each step
3. Screenshots will be saved and a markdown report generated

Press Enter to continue...
`);

const steps = [
  {
    step: 1,
    name: "Homepage",
    instructions: "Navigate to the homepage (http://localhost:3000)",
    filename: "01-homepage.png"
  },
  {
    step: 2,
    name: "Login/Register Page",
    instructions: "Click on 'Register' or 'Sign In' button",
    filename: "02-login-register.png"
  },
  {
    step: 3,
    name: "Create Account",
    instructions: "Click 'Don't have an account? Register' and fill in email/password",
    filename: "03-create-account.png"
  },
  {
    step: 4,
    name: "Parent Information",
    instructions: "Navigate to /portal/registration and view the parent info form",
    filename: "04-parent-info.png"
  },
  {
    step: 5,
    name: "Student Information",
    instructions: "Fill parent info and click Next to see student form",
    filename: "05-student-info.png"
  },
  {
    step: 6,
    name: "Multiple Students",
    instructions: "Click 'Add Another Student' to show multiple student form",
    filename: "05b-multiple-students.png"
  },
  {
    step: 7,
    name: "Route Selection",
    instructions: "Continue to route selection step",
    filename: "06-route-selection.png"
  },
  {
    step: 8,
    name: "Door-to-Door Service",
    instructions: "If available, capture door-to-door option screen",
    filename: "07-door-to-door.png"
  },
  {
    step: 9,
    name: "Schedule Review",
    instructions: "Continue to schedule review step",
    filename: "08-schedule-review.png"
  },
  {
    step: 10,
    name: "Order Summary",
    instructions: "Continue to order summary with pricing",
    filename: "09-order-summary.png"
  },
  {
    step: 11,
    name: "Terms & Conditions",
    instructions: "Continue to terms and conditions step",
    filename: "10-terms-conditions.png"
  },
  {
    step: 12,
    name: "Payment Policy",
    instructions: "Continue to payment policy step",
    filename: "11-payment-policy.png"
  },
  {
    step: 13,
    name: "Final Review",
    instructions: "Continue to final review step",
    filename: "12-final-review.png"
  },
  {
    step: 14,
    name: "Mobile Homepage",
    instructions: "Resize browser to mobile width (375px) and go to homepage",
    filename: "13-mobile-homepage.png"
  },
  {
    step: 15,
    name: "Mobile Registration",
    instructions: "Navigate to registration form on mobile view",
    filename: "14-mobile-registration.png"
  }
];

console.log(`
Manual Screenshot Instructions:
==============================

For each step below:
1. Follow the instruction to navigate to the correct page/state
2. Take a screenshot using your browser or OS screenshot tool
3. Save it with the provided filename in a 'screenshots' folder

Steps to capture:
`);

steps.forEach(s => {
  console.log(`\n${s.step}. ${s.name}`);
  console.log(`   Instruction: ${s.instructions}`);
  console.log(`   Save as: screenshots/${s.filename}`);
});

console.log(`
\nAfter capturing all screenshots, we'll generate a markdown report.

Alternative: Use browser automation
===================================
If you have Playwright installed, you can use the browser automation tools:

1. mcp__playwright__browser_navigate - Navigate to URLs
2. mcp__playwright__browser_take_screenshot - Capture screenshots
3. mcp__playwright__browser_click - Click elements
4. mcp__playwright__browser_type - Fill forms

Would you like me to:
A) Generate the markdown template now (you'll add screenshots manually)
B) Use browser automation to capture screenshots
C) Create a step-by-step guide for manual capture

Let me know your preference!
`);