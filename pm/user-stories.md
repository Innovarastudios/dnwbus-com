# DNWbus.com User Stories

## Epic 1: Parent Registration System

### Story 1.1: Parent Account Creation
**As a** parent  
**I want to** create an account for bus registration  
**So that I** can register my children for the school bus service  

**Acceptance Criteria:**
- [ ] Registration button on signup form is functional
- [ ] Form validates email format and password requirements
- [ ] Account creation sends confirmation email
- [ ] User can log in after registration
- [ ] Duplicate email addresses are prevented

### Story 1.2: Password Recovery
**As a** parent who forgot my password  
**I want to** reset my password via email  
**So that I** can regain access to my account  

**Acceptance Criteria:**
- [ ] "Forgot Password" link visible on login page
- [ ] Email sent with reset link when requested
- [ ] Reset link expires after 24 hours
- [ ] Password successfully updates after reset
- [ ] User can log in with new password

### Story 1.3: Registration Form Navigation
**As a** parent filling out the registration form  
**I want to** navigate back to previous steps  
**So that I** can review and modify my entries  

**Acceptance Criteria:**
- [ ] Back button functions on all form steps
- [ ] Form data persists when navigating back
- [ ] Changes can be made and saved
- [ ] Progress indicator shows current step

### Story 1.4: Terms and Conditions Review
**As a** parent  
**I want to** read and acknowledge the terms and conditions  
**So that I** understand my obligations  

**Acceptance Criteria:**
- [ ] T&C displayed in scrollable container
- [ ] User must scroll to bottom to enable checkbox
- [ ] Cannot proceed without checking acknowledgment
- [ ] T&C text is fully readable and formatted

## Epic 2: Door-to-Door Service

### Story 2.1: Door-to-Door Service Selection
**As a** parent  
**I want to** select door-to-door service for my children  
**So that they** can be picked up and dropped off at home  

**Acceptance Criteria:**
- [ ] Checkbox visible for routes with door-to-door availability
- [ ] "Subject to availability" notice displayed
- [ ] Selection enables additional form fields
- [ ] Not available for Minyan routes
- [ ] Saves selection to database

### Story 2.2: Door-to-Door Address Collection
**As a** parent who selected door-to-door service  
**I want to** provide my home address and special instructions  
**So that** the driver knows where to pick up my children  

**Acceptance Criteria:**
- [ ] Address field appears when service selected
- [ ] Special instructions text area available
- [ ] Fields are required when service is selected
- [ ] Data persists through form navigation
- [ ] Address validates for proper format

### Story 2.3: Door-to-Door Pricing Display
**As a** parent  
**I want to** see the door-to-door service pricing  
**So that I** understand the additional costs  

**Acceptance Criteria:**
- [ ] Base route price shown separately
- [ ] Door-to-door fees itemized per child
- [ ] Per-family fee charged only once
- [ ] Total calculation includes all fees
- [ ] Pricing rules: Round trip $700 first + $75/additional, One-way $420 family + $40/additional

## Epic 3: Payment and Invoicing

### Story 3.1: QuickBooks Customer Creation
**As a** system administrator  
**I want** customer records automatically created in QuickBooks  
**So that** invoicing can be automated  

**Acceptance Criteria:**
- [ ] Check if customer exists before creating
- [ ] Create new customer with parent details
- [ ] Link customer ID to parent record
- [ ] Handle QuickBooks API errors gracefully

### Story 3.2: Invoice Generation
**As a** system administrator  
**I want** 11 invoices generated per registration  
**So that** payments can be collected monthly  

**Acceptance Criteria:**
- [ ] Invoice 1: $100 registration fee due July 15
- [ ] Invoices 2-11: (Total - $100) ÷ 10 due 1st of each month
- [ ] All invoices dated the 1st
- [ ] Include child names and route details
- [ ] Send to QuickBooks automatically

### Story 3.3: Payment Notifications
**As a** parent  
**I want to** receive confirmation of my registration  
**So that I** know my children are enrolled  

**Acceptance Criteria:**
- [ ] Email sent upon registration completion
- [ ] Includes registration summary
- [ ] Lists payment schedule
- [ ] Provides contact information
- [ ] DNW staff notified for Benji Pay setup

## Epic 4: Route Management

### Story 4.1: High School Route Consolidation
**As an** administrator  
**I want** all high school students on one route  
**So that I** can sort them by school after registration  

**Acceptance Criteria:**
- [ ] TBY, BCH, BYHS, Bnos show as single route option
- [ ] Price: $1,650 for all high schools
- [ ] Students tagged with specific school
- [ ] Can be sorted/filtered in admin portal

### Story 4.2: Route Pricing Configuration
**As an** administrator  
**I want to** set different prices for each route  
**So that** parents are charged correctly  

**Acceptance Criteria:**
- [ ] BCM North: $1,500
- [ ] BCM South: $1,500
- [ ] BYES + Yesodei: $1,650
- [ ] One-way trips: $1,195
- [ ] Prices display correctly in registration

### Story 4.3: Stop Location Management
**As an** administrator  
**I want to** enter GPS coordinates for bus stops  
**So that** routes can be mapped accurately  

**Acceptance Criteria:**
- [ ] Manual lat/long entry fields
- [ ] Google Maps integration for lookup
- [ ] Bulk import via spreadsheet
- [ ] Coordinates saved to database
- [ ] Validation for coordinate format

## Epic 5: Admin Portal

### Story 5.1: Registration Status Management
**As an** administrator  
**I want to** mark registrations as paid  
**So that I** can track payment status  

**Acceptance Criteria:**
- [ ] Paid/unpaid status toggle
- [ ] Payment date recording
- [ ] Filter by payment status
- [ ] Export paid registrations
- [ ] Audit trail of status changes

### Story 5.2: Bulk Data Import
**As an** administrator  
**I want to** import data via spreadsheet  
**So that I** can quickly add multiple records  

**Acceptance Criteria:**
- [ ] Download template spreadsheet
- [ ] Upload CSV/Excel files
- [ ] Validation of data format
- [ ] Error reporting for invalid rows
- [ ] Success confirmation with count

## Epic 6: Mobile Experience

### Story 6.1: Mobile Registration
**As a** parent using a mobile device  
**I want to** complete registration on my phone  
**So that I** can register anywhere  

**Acceptance Criteria:**
- [ ] All buttons functional on touch devices
- [ ] Forms adapt to mobile screens
- [ ] No horizontal scrolling required
- [ ] Keyboard doesn't obscure inputs
- [ ] Works on iOS and Android

### Story 6.2: Mobile Navigation
**As a** mobile user  
**I want** easy navigation  
**So that I** can find what I need quickly  

**Acceptance Criteria:**
- [ ] Hamburger menu for mobile
- [ ] Touch-friendly button sizes
- [ ] Readable text without zooming
- [ ] Fast page load times

## Epic 7: Website Content

### Story 7.1: Homepage Call-to-Actions
**As a** website visitor  
**I want** clear action buttons  
**So that I** know what to do next  

**Acceptance Criteria:**
- [ ] "Book a Charter" button functional
- [ ] "Register/Login" prominently displayed
- [ ] All "Read more" buttons work
- [ ] Buttons have hover states
- [ ] Clear visual hierarchy

### Story 7.2: Under Construction Pages
**As a** visitor to incomplete pages  
**I want** helpful messaging  
**So that I** know when content will be available  

**Acceptance Criteria:**
- [ ] Clear "Under Construction" message
- [ ] Expected completion timeframe
- [ ] Contact information displayed
- [ ] Link back to main pages

## Epic 8: Infrastructure

### Story 8.1: Domain Configuration
**As a** system administrator  
**I want** dnwbus.com properly configured  
**So that** the site is accessible  

**Acceptance Criteria:**
- [ ] A records point to hosting
- [ ] CNAME records for subdomains
- [ ] SSL certificate installed
- [ ] www redirect configured
- [ ] DNS propagation complete

### Story 8.2: Email Infrastructure
**As a** system administrator  
**I want** email properly configured  
**So that** transactional emails deliver  

**Acceptance Criteria:**
- [ ] SPF record configured
- [ ] DKIM signing enabled
- [ ] DMARC policy set
- [ ] From address uses @dnwbus.com
- [ ] Test emails deliver successfully

## Epic 9: Special Requirements

### Story 9.1: YYH PM Route Restriction
**As an** administrator  
**I want** YYH PM route limited to 4:10 dismissal  
**So that** only eligible students can register  

**Acceptance Criteria:**
- [ ] YYH PM shows only 4:10 option
- [ ] Other dismissal times disabled
- [ ] Clear messaging about restriction
- [ ] Validation prevents other times

### Story 9.2: Minyan Route Restrictions
**As a** parent  
**I want to** see which services are unavailable for Minyan routes  
**So that I** don't select incompatible options  

**Acceptance Criteria:**
- [ ] Door-to-door unavailable for Minyan
- [ ] Clear messaging when restricted
- [ ] Darchei + Ohr Chaim grouped
- [ ] South yeshivas grouped separately

## Priority Matrix

### 🚨 Critical (Launch Blockers)
- Story 1.1: Registration button fix
- Story 1.3: Back button functionality
- Story 2.1-2.3: Door-to-door implementation
- Story 8.1: Domain configuration

### 📋 High Priority
- Story 1.2: Password recovery
- Story 1.4: Terms and conditions
- Story 3.1-3.3: QuickBooks integration
- Story 8.2: Email configuration

### 🛠️ Medium Priority
- Story 4.1-4.3: Route management
- Story 5.1-5.2: Admin enhancements
- Story 6.1-6.2: Mobile experience
- Story 7.1-7.2: Content updates

### 📊 Nice to Have
- Story 9.1-9.2: Special requirements
- Advanced reporting features
- Parent portal enhancements
- Automated route optimization