# DNWbus.com - Project Tasks

## 🚨 Critical Issues (Blocking Launch)

### 1. Registration Button Not Working ❌
- **Issue**: Register button on signup form is not functional (reported multiple times)
- **Priority**: URGENT - Users cannot create accounts
- **Location**: `/login` page signup form
- **Last reported**: June 16, 2025

### 2. Domain Configuration ❌
- **Issue**: Need DNS access to configure dnwbus.com
- **Requirements**:
  - A records for web hosting
  - CNAME records for subdomain routing
  - DKIM, SPF, and DMARC records for email
- **Status**: Domain is with SquareSpace, hosting with WSG
- **Blocker**: No login credentials provided yet

### 3. Door-to-Door Service Implementation ❌
- **Issue**: Door-to-door option not visible in registration form
- **Requirements**:
  - Checkbox to select door-to-door service
  - Conditional fields for pickup address and special instructions
  - Pricing calculation logic (see pricing structure below)
  - Subject to availability indicator

### 4. Back Button on Final Page ❌
- **Issue**: Back button on final review page doesn't work
- **Impact**: Users cannot make adjustments before submission

## 📋 High Priority Tasks

### 5. Terms and Conditions Display 🔄
- **Requirement**: Make T&C fully visible with mandatory scroll
- **Current**: Hidden or collapsed
- **Need**: Force scroll with checkbox acknowledgment

### 6. QuickBooks Integration 🔄
- **Status**: Basic integration planned
- **Requirements**:
  - Create customer if not exists
  - Create 11 invoices per registration:
    - Invoice 1: $100/child registration fee (due July 15)
    - Invoices 2-11: Remaining balance ÷ 10 (due 1st of each month)
  - All invoices dated the 1st of the month
  - Send confirmation email to parent
  - Send alert to DNW staff for manual Benji Pay processing

### 7. "Read More" Buttons ❌
- **Issue**: All "Read more" buttons are non-functional
- **Location**: Throughout the site

### 8. Forgot Password Feature ❌
- **Missing**: No password recovery option on login page

## 💰 Pricing Structure Implementation

### Base Pricing
- **High Schools** (all grouped): $1,650
  - Tiferes Bais Yaakov (TBY)
  - BCH
  - BYHS
  - Bnos
- **Elementary Schools**:
  - BCM North: $1,500
  - BCM South: $1,500
  - BYES + Yesodei: $1,650 (YYH PM is 4:10 only)
- **Minyan Routes**:
  - Darchei + Ohr Chaim
  - All other south yeshivas
- **One-way trips**: $1,195 (subject to availability)

### Door-to-Door Pricing
- **Round trip**: $700 first child + $75 per additional child PER BUS
- **One-way**: $420 per family + $40 per additional child
- **Restrictions**:
  - Not available for Minyan routes
  - Subject to availability (limited spots per bus)
  - If multiple buses, charge applies per bus

## 🛠️ Technical Tasks

### 9. Mobile Responsiveness Issues
- Buttons not working on mobile devices (Android/iPhone)
- General UI/UX improvements needed

### 10. Email Configuration
- Set up transactional emails from @dnwbus.com
- Configure authentication headers (DKIM, SPF, DMARC)

### 11. Admin Portal Enhancements
- Manual lat/long entry for stops (via Google Maps)
- Bulk import capability via spreadsheet
- Mark registrations as paid/completed

## 📊 Data Model Updates

### 12. Route Organization
- **High Schools**: Merge all as one route (sort after registration)
- **Elementary**: Keep BCM North, BCM South, BYES+Yesodei separate
- **Important**: YYH PM is 4:10 dismissal ONLY

### 13. Payment Flow
1. Parent completes registration
2. System creates QuickBooks customer and invoices
3. Email sent to parent confirming registration
4. Email sent to DNW staff to process Benji Pay
5. Staff manually sends invoice through Benji Pay
6. Benji Pay auto-charges on due dates
7. QuickBooks auto-updates when paid
8. Manual update in DNW portal when fully paid

## 🎨 UI/UX Improvements

### 14. Homepage Updates
- "Book a Charter" button (currently says "Learn more")
- Register/Login button more prominent
- Mobile-friendly navigation

### 15. Under Construction Pages
- Create proper "under construction" messaging
- Contact information visible

## 📝 Content Tasks

### 16. Route Stop Information
- Collect lat/long for all stops
- Use Google Maps for coordinate extraction
- Format: address → search → extract from URL

## 🔍 Testing & QA

### 17. End-to-End Testing
- Complete registration flow
- Payment integration
- Admin functionality
- Mobile device testing

### 18. Bug Fixes
- Fix all non-functional buttons
- Resolve mobile touch issues
- Ensure form validation works

## 📅 Timeline

- **Original Deadline**: April 1, 2025
- **Revised Deadline**: May 1, 2025 (missed)
- **Current Status**: ~90% complete
- **Target**: ASAP - Parents inquiring about next year

## 🚀 Launch Checklist

- [ ] Fix registration button
- [ ] Implement door-to-door service
- [ ] Configure domain DNS
- [ ] Complete QuickBooks integration
- [ ] Fix back button on final page
- [ ] Make T&C fully visible
- [ ] Add forgot password feature
- [ ] Test all functionality
- [ ] Deploy to dnwbus.com
- [ ] Send login credentials to admin users

## 📌 Notes

- Project has experienced delays due to health issues and family matters
- Core functionality is mostly implemented
- Main blockers are bug fixes and domain configuration
- Benji Pay integration limited due to lack of API