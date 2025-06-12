# dnwbus-com MVP Design Document

## Overview

dnwbus-com is an application for DNW bus registration and related activities. It is designed to streamline the process for families to register for school bus service, while providing administrative tools for managing routes, schools, and registrations. The app is split into three main user experiences, all delivered as a single Next.js application:

- **Website**: Public-facing site introducing DNW Bus, its services, and providing information to prospective and current families.
- **Parent Portal**: Secure area for parents to register their children, review their registration, and manage their information.
- **Admin Portal**: Secure area for administrators to manage schools, routes, registration parameters, and view registrations.

## MVP User Experience & Features

### Website
- **Homepage**: Welcomes visitors, introduces DNW Bus, and highlights the company’s values and services.
- **Contact Information**: Easy access to contact details for inquiries.
- **Learn More/Call to Action**: Prominent buttons and links guide users to begin the registration process.

### Parent Portal
- **Registration Form**: The core feature, guiding parents through a multi-step process:
  1. **Parent Information**: Collects contact and address details.
  2. **Student Information**: Allows entry of one or more children, including name, age, grade, and school. Parents select from available schools and route options (with pricing shown).
  3. **Review & Consent**: Parents review all entered information, acknowledge terms and policies, and see a summary of fees (including deposits and any late fees).
  4. **Final Review & Submission**: Parents confirm billing address, review total costs, and submit the registration. Confirmation and next steps are provided.
- **Terms & Policies**: Clear presentation of terms, payment policies, and other requirements, with checkboxes for acknowledgment before submission.
- **Responsive Design**: Usable on desktop and mobile devices.

### Admin Portal
- **School Management**: Admins can add, edit, and manage schools served by DNW Bus.
- **Route & Option Management**: Admins define bus routes and assign them to schools, including setting prices and availability.
- **Registration Oversight**: View and manage submitted registrations, including parent and student details.
- **Entitlements & Policies**: Admins can configure special entitlements or requirements for specific routes or schools.

## Key MVP Goals
- **Simple, Guided Registration**: The registration process is step-by-step, with clear instructions and validation at each stage.
- **Transparency**: All fees, terms, and policies are presented up front, with no hidden costs.
- **Admin Control**: Admins have the tools to update offerings and respond to demand without technical intervention.
- **Security & Privacy**: Personal information is protected and only accessible to authorized users.
- **Automated Notifications**: The system sends automated notifications to parents and admins during the registration process (e.g., confirmation, next steps, reminders).
- **Seamless Billing Integration**: While payments are not taken directly, the system integrates with QuickBooks and BenjiPays to streamline the billing process for DNW.

## Out of Scope for MVP
- Direct online payment processing (payments are not handled within the app itself)
- Advanced reporting or analytics

## Known Issues & Planned Improvements
1. **Door-to-Door Option**: Door-to-door service is not yet available as a selectable option on the site.
2. **Terms and Conditions Visibility**: The full terms and conditions should be fully visible for parents to check off, rather than hidden behind a link or button.
3. **Read More Buttons**: The "read more" buttons for terms and policies are currently non-functional and need to be fixed.
4. **Go Back Button on Final Page**: The "Go Back" button on the last page before submission does not work, preventing users from making adjustments before submitting.

Other than these issues, the MVP is functioning as intended. Thank you for your feedback!

## Summary

dnwbus-com MVP focuses on making school bus registration easy and transparent for families, while giving administrators the flexibility to manage offerings and registrations efficiently. The user experience is designed to be welcoming, clear, and supportive at every step.
