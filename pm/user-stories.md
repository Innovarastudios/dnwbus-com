# DNWbus.com User Stories

## Epic 1: Parent Registration System

### **[P0]** Story 1.1: Parent Account Creation
**As a** parent  
**I want to** create an account for bus registration  
**So that I** can register my children for the school bus service

**Acceptance Criteria:**
- [x] **[P0]** Registration button on signup form is functional
- [x] **[P0]** User can log in after registration
- [x] **[P0]** Form validates email format and password requirements
- [x] **[P0]** Duplicate email addresses are prevented
- [x] **[P1]** Account creation sends confirmation email

### **[P0]** Story 1.3: Registration Form Navigation
**As a** parent filling out the registration form  
**I want to** navigate back to previous steps  
**So that I** can review and modify my entries  

**Acceptance Criteria:**
- [ ] **[P0]** Back button functions on all form steps
- [ ] **[P0]** Form data persists when navigating back
- [ ] **[P0]** Changes can be made and saved
- [ ] **[P1]** Progress indicator shows current step

### **[P1]** Story 1.2: Password Recovery
**As a** parent who forgot my password  
**I want to** reset my password via email  
**So that I** can regain access to my account  

**Acceptance Criteria:**
- [ ] **[P0]** "Forgot Password" link visible on login page
- [ ] **[P0]** Email sent with reset link when requested
- [ ] **[P0]** Password successfully updates after reset
- [ ] **[P0]** User can log in with new password
- [ ] **[P1]** Reset link expires after 24 hours

### **[P1]** Story 1.4: Terms and Conditions Review
**As a** parent  
**I want to** read and acknowledge the terms and conditions  
**So that I** understand my obligations  

**Acceptance Criteria:**
- [ ] **[P0]** Cannot proceed without checking acknowledgment
- [ ] **[P0]** T&C text is fully readable and formatted
- [ ] **[P1]** T&C displayed in scrollable container
- [ ] **[P2]** User must scroll to bottom to enable checkbox

## Epic 2: Door-to-Door Service

### **[P0]** Story 2.1: Door-to-Door Service Selection
**As a** parent  
**I want to** select door-to-door service for my children  
**So that they** can be picked up and dropped off at home  

**Acceptance Criteria:**
- [ ] **[P0]** Checkbox visible for routes with door-to-door availability
- [ ] **[P0]** Selection enables additional form fields
- [ ] **[P0]** Saves selection to database
- [ ] **[P0]** Not available for Minyan routes
- [ ] **[P1]** "Subject to availability" notice displayed

### **[P0]** Story 2.2: Door-to-Door Address Collection
**As a** parent who selected door-to-door service  
**I want to** provide my home address and special instructions  
**So that** the driver knows where to pick up my children  

**Acceptance Criteria:**
- [ ] **[P0]** Address field appears when service selected
- [ ] **[P0]** Fields are required when service is selected
- [ ] **[P0]** Data persists through form navigation
- [ ] **[P1]** Address validates for proper format
- [ ] **[P2]** Special instructions text area available

### **[P0]** Story 2.3: Door-to-Door Pricing Display
**As a** parent  
**I want to** see the door-to-door service pricing  
**So that I** understand the additional costs  

**Acceptance Criteria:**
- [ ] **[P0]** Total calculation includes all fees
- [ ] **[P0]** Per-family fee charged only once
- [ ] **[P0]** Pricing rules: Round trip $700 first + $75/additional, One-way $420 family + $40/additional
- [ ] **[P1]** Base route price shown separately
- [ ] **[P1]** Door-to-door fees itemized per child

## Epic 3: Payment and Invoicing

### **[P0]** Story 3.1: QuickBooks Customer Creation
**As a** system administrator  
**I want** customer records automatically created in QuickBooks  
**So that** invoicing can be automated  

**Acceptance Criteria:**
- [ ] **[P0]** Create new customer with parent details
- [ ] **[P0]** Link customer ID to parent record
- [ ] **[P0]** Check if customer exists before creating
- [ ] **[P1]** Handle QuickBooks API errors gracefully

### **[P0]** Story 3.2: Invoice Generation
**As a** system administrator  
**I want** 11 invoices generated per registration  
**So that** payments can be collected monthly  

**Acceptance Criteria:**
- [ ] **[P0]** Invoice 1: $100 registration fee due July 15
- [ ] **[P0]** Invoices 2-11: (Total - $100) ÷ 10 due 1st of each month
- [ ] **[P0]** Send to QuickBooks automatically
- [ ] **[P1]** All invoices dated the 1st
- [ ] **[P1]** Include child names and route details

### **[P0]** Story 3.3: Payment Notifications
**As a** parent  
**I want to** receive confirmation of my registration  
**So that I** know my children are enrolled  

**Acceptance Criteria:**
- [ ] **[P0]** Email sent upon registration completion
- [ ] **[P0]** Includes registration summary
- [ ] **[P1]** Lists payment schedule
- [ ] **[P1]** DNW staff notified for Benji Pay setup
- [ ] **[P2]** Provides contact information

## Epic 4: Route Management

### **[P1]** Story 4.2: Route Pricing Configuration
**As an** administrator  
**I want to** set different prices for each route  
**So that** parents are charged correctly  

**Acceptance Criteria:**
- [ ] **[P0]** Prices display correctly in registration
- [ ] **[P1]** BCM North: $1,500
- [ ] **[P1]** BCM South: $1,500
- [ ] **[P1]** BYES + Yesodei: $1,650
- [ ] **[P1]** One-way trips: $1,195

### **[P2]** Story 4.1: High School Route Consolidation
**As an** administrator  
**I want** all high school students on one route  
**So that I** can sort them by school after registration  

**Acceptance Criteria:**
- [ ] **[P1]** TBY, BCH, BYHS, Bnos show as single route option
- [ ] **[P1]** Price: $1,650 for all high schools
- [ ] **[P1]** Students tagged with specific school
- [ ] **[P2]** Can be sorted/filtered in admin portal

### **[P2]** Story 4.3: Stop Location Management
**As an** administrator  
**I want to** enter GPS coordinates for bus stops  
**So that** routes can be mapped accurately  

**Acceptance Criteria:**
- [ ] **[P1]** Manual lat/long entry fields
- [ ] **[P1]** Coordinates saved to database
- [ ] **[P2]** Validation for coordinate format
- [ ] **[P2]** Google Maps integration for lookup
- [ ] **[P3]** Bulk import via spreadsheet

## Epic 5: Admin Portal

### **[P1]** Story 5.1: Registration Status Management
**As an** administrator  
**I want to** mark registrations as paid  
**So that I** can track payment status  

**Acceptance Criteria:**
- [ ] **[P0]** Paid/unpaid status toggle
- [ ] **[P1]** Payment date recording
- [ ] **[P1]** Filter by payment status
- [ ] **[P2]** Export paid registrations
- [ ] **[P3]** Audit trail of status changes

### **[P2]** Story 5.2: Bulk Data Import
**As an** administrator  
**I want to** import data via spreadsheet  
**So that I** can quickly add multiple records  

**Acceptance Criteria:**
- [ ] **[P1]** Upload CSV/Excel files
- [ ] **[P1]** Validation of data format
- [ ] **[P1]** Error reporting for invalid rows
- [ ] **[P2]** Download template spreadsheet
- [ ] **[P2]** Success confirmation with count

## Epic 6: Mobile Experience

### **[P2]** Story 6.1: Mobile Registration
**As a** parent using a mobile device  
**I want to** complete registration on my phone  
**So that I** can register anywhere  

**Acceptance Criteria:**
- [ ] **[P0]** All buttons functional on touch devices
- [ ] **[P0]** Forms adapt to mobile screens
- [ ] **[P0]** Works on iOS and Android
- [ ] **[P1]** No horizontal scrolling required
- [ ] **[P1]** Keyboard doesn't obscure inputs

### **[P2]** Story 6.2: Mobile Navigation
**As a** mobile user  
**I want** easy navigation  
**So that I** can find what I need quickly  

**Acceptance Criteria:**
- [ ] **[P1]** Touch-friendly button sizes
- [ ] **[P1]** Readable text without zooming
- [ ] **[P2]** Hamburger menu for mobile
- [ ] **[P2]** Fast page load times

## Epic 7: Website Content

### **[P2]** Story 7.1: Homepage Call-to-Actions
**As a** website visitor  
**I want** clear action buttons  
**So that I** know what to do next  

**Acceptance Criteria:**
- [ ] **[P0]** "Register/Login" prominently displayed
- [ ] **[P1]** Clear visual hierarchy
- [ ] **[P2]** All "Read more" buttons work
- [ ] **[P2]** "Book a Charter" button functional
- [ ] **[P3]** Buttons have hover states

### **[P3]** Story 7.2: Under Construction Pages
**As a** visitor to incomplete pages  
**I want** helpful messaging  
**So that I** know when content will be available  

**Acceptance Criteria:**
- [ ] **[P1]** Clear "Under Construction" message
- [ ] **[P2]** Link back to main pages
- [ ] **[P2]** Contact information displayed
- [ ] **[P3]** Expected completion timeframe

## Epic 8: Infrastructure

### **[P0]** Story 8.1: Domain Configuration
**As a** system administrator  
**I want** dnwbus.com properly configured  
**So that** the site is accessible  

**Acceptance Criteria:**
- [ ] **[P0]** A records point to hosting
- [ ] **[P0]** SSL certificate installed
- [ ] **[P0]** DNS propagation complete
- [ ] **[P1]** www redirect configured
- [ ] **[P1]** CNAME records for subdomains

### **[P1]** Story 8.2: Email Infrastructure
**As a** system administrator  
**I want** email properly configured  
**So that** transactional emails deliver  

**Acceptance Criteria:**
- [ ] **[P0]** Test emails deliver successfully
- [ ] **[P0]** From address uses @dnwbus.com
- [ ] **[P1]** SPF record configured
- [ ] **[P2]** DKIM signing enabled
- [ ] **[P2]** DMARC policy set

## Epic 9: Special Requirements

### **[P3]** Story 9.1: YYH PM Route Restriction
**As an** administrator  
**I want** YYH PM route limited to 4:10 dismissal  
**So that** only eligible students can register  

**Acceptance Criteria:**
- [ ] **[P1]** YYH PM shows only 4:10 option
- [ ] **[P1]** Validation prevents other times
- [ ] **[P2]** Other dismissal times disabled
- [ ] **[P2]** Clear messaging about restriction

### **[P3]** Story 9.2: Minyan Route Restrictions
**As a** parent  
**I want to** see which services are unavailable for Minyan routes  
**So that I** don't select incompatible options  

**Acceptance Criteria:**
- [ ] **[P1]** Door-to-door unavailable for Minyan
- [ ] **[P2]** Clear messaging when restricted
- [ ] **[P2]** Darchei + Ohr Chaim grouped
- [ ] **[P2]** South yeshivas grouped separately

## Priority Matrix

### 🚨 P0 - Critical (Launch Blockers)
- Story 1.1: Parent Account Creation
- Story 1.3: Registration Form Navigation
- Story 2.1: Door-to-Door Service Selection
- Story 2.2: Door-to-Door Address Collection
- Story 2.3: Door-to-Door Pricing Display
- Story 3.1: QuickBooks Customer Creation
- Story 3.2: Invoice Generation
- Story 3.3: Payment Notifications
- Story 8.1: Domain Configuration

### 📋 P1 - High Priority
- Story 1.2: Password Recovery
- Story 1.4: Terms and Conditions Review
- Story 4.2: Route Pricing Configuration
- Story 5.1: Registration Status Management
- Story 8.2: Email Infrastructure

### 🛠️ P2 - Medium Priority
- Story 4.1: High School Route Consolidation
- Story 4.3: Stop Location Management
- Story 5.2: Bulk Data Import
- Story 6.1: Mobile Registration
- Story 6.2: Mobile Navigation
- Story 7.1: Homepage Call-to-Actions

### 📊 P3 - Nice to Have
- Story 7.2: Under Construction Pages
- Story 9.1: YYH PM Route Restriction
- Story 9.2: Minyan Route Restrictions
- Advanced reporting features
- Parent portal enhancements
- Automated route optimization