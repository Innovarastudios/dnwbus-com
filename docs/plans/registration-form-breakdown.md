# Registration Form Breakdown Plan

## Overview
This document provides a comprehensive breakdown of the DNWbus registration form system, its current state, identified issues, and a roadmap for improvements.

## 🚨 URGENT: 24-Hour Launch Plan
**Goal**: Launch the website and registration system within 24 hours with minimum viable functionality - parents can complete registration and data is stored.

### Critical Path (Must Complete in 24 Hours)
1. **Fix Registration Blockers** (4-6 hours)
   - Fix "Go Back" button on final review page
   - Fix terms & conditions display (make full content visible)
   - Fix placeholder text for prefix field (currently shows "prefix" instead of proper placeholder)
   - Verify all data persistence is working

2. **Testing** (2-3 hours)
   - Complete end-to-end registration test
   - Test on mobile devices
   - Verify data saves to database

3. **Deployment** (2-3 hours)
   - Deploy to production
   - Update DNS records for dnwbus.com
   - Verify SSL and connectivity

### What We're Deferring Until Post-Launch
- Email notifications (handle manually day 1, but track what needs sending)
  - All submitted registrations will need confirmation emails sent retroactively
  - Keep a list/query of registrations without sent emails
- Payment processing (collect info, process offline)
- Admin portal (query database directly)
- Entitlements system (prices stable for 24hrs)
- UI/UX polish (functional is sufficient)

### Immediate Actions for Feedback
- **Screen recording/screenshots needed ASAP** for DNW review:
  - Registration flow walkthrough
  - Each form step interface
  - Mobile vs desktop views
  - Door-to-door selection process
  - Final review and submission

## Current Registration Flow

### 1. Form Steps
The registration process consists of the following steps:
1. **Parent Info Step** - Collects parent/guardian contact information
2. **Student Info Step** - Collects student details (supports multiple students)
3. **Route Selection** - Choose school, route options, and stops
4. **Door-to-Door Step** - Optional service selection with additional fees
5. **Schedule Review** - Review selected routes and schedules
6. **Order Summary** - Review pricing and selections
7. **Terms & Conditions** - Accept policies and terms
8. **Payment Policy** - Review payment terms
9. **Final Review** - Complete review before submission

### 2. Current Architecture

#### Frontend Components
- **Location**: `/apps/fe/src/components/pages/registration/`
- **Main Component**: `RegistrationForm.tsx` - Orchestrates the multi-step flow
- **Step Components**: Individual components for each registration step
- **Form State**: React Final Form with localStorage persistence
- **Validation**: Valibot schemas integrated into form components

#### API Endpoints
- **Location**: `/apps/fe/src/app/api/registration/`
- **Endpoints**:
  - `/api/registration/parent_info` - Save parent information
  - `/api/registration/student_info` - Save student information
  - `/api/registration/submit` - Final submission

#### Database Services
- **Location**: `/apps/fe/src/lib/supabase/services/`
- **Service**: `SupabaseRegistrationPersistenceService` - Handles all registration data operations

## Identified Issues & Requirements

### 1. Immediate Fixes Needed

#### A. Terms & Conditions Display
- **Issue**: Full terms not visible, hidden behind non-functional "read more" link
- **Impact**: Parents cannot review complete terms before accepting
- **Solution**: Display full terms inline or in a properly functioning modal

#### B. Navigation Issues
- **Issue**: "Go Back" button on final review page doesn't work
- **Impact**: Parents cannot edit information before submission
- **Solution**: Fix navigation state management

#### C. Form Validation & Error Handling
- **Issue**: Unclear error messages and validation feedback
- **Impact**: User frustration and incomplete registrations
- **Solution**: Implement comprehensive validation with clear error messaging

#### D. UI/Form Field Issues
- **Issue**: Prefix field shows "prefix" as placeholder instead of proper text (e.g., "Mr./Ms./Dr.")
- **Impact**: Confusing form field labeling
- **Solution**: Update placeholder text to be more descriptive

- **Issue**: Email field on signup form is type="text" instead of type="email"
- **Impact**: No email validation, no mobile keyboard optimization
- **Solution**: Change input type to "email" for proper validation and mobile UX

- **Issue**: Email validation rejects valid emails with "+" character (e.g., user+tag@domain.com)
- **Impact**: Cannot use Gmail-style email aliases for testing or filtering
- **Solution**: Update email validation regex to accept RFC-compliant email addresses

- **Issue**: Form clears all field values after validation error
- **Impact**: Users must re-enter all information if any field has an error
- **Solution**: Preserve form values on validation errors, only clear on successful submission

### 2. Missing Core Features

#### A. Entitlements System
- **Current Issue**: Pricing tied directly to route options, can change after registration
- **Required Solution**:
  - Create `route_option_entitlements` table
  - Store fixed pricing at registration time
  - Track door-to-door approval status
  - Migrate existing registrations

#### B. Email Notifications
- **Missing Features**:
  - Registration confirmation emails
  - Admin notifications for new registrations
  - Incomplete registration reminders
  - Status update notifications

#### C. Payment Integration
- **Current State**: No payment processing
- **Required**: BenjiPays integration for payment collection

### 3. Admin Portal Gaps

#### A. Registration Management
- **Missing**: Interface to view and manage registrations
- **Required**: CRUD operations for registration data

#### B. Door-to-Door Approvals
- **Missing**: Workflow for reviewing and approving door-to-door requests
- **Required**: Status management interface

## Implementation Roadmap

### 🔥 Day 1: Launch (Next 24 Hours)
1. **Hours 1-6**: Fix Critical Blockers
   - Fix "Go Back" button functionality
   - Display full terms and conditions
   - Test data persistence
   
2. **Hours 7-9**: Testing
   - Complete registration flow test
   - Mobile device testing
   - Verify database records
   
3. **Hours 10-12**: Deploy & Launch
   - Production deployment
   - DNS configuration
   - Monitor for issues

### 📅 Days 2-3: Post-Launch Improvements
1. **Day 2 Morning**: 
   - Monitor and fix any critical bugs
   - Start basic admin view for registrations
   
2. **Day 2 Afternoon**:
   - Begin entitlements system design
   - Add basic email confirmation (if possible)
   
3. **Day 3**:
   - Continue entitlements implementation
   - Improve validation and error handling
   - Enhanced admin interface

### 📋 Week 2: Core Features
1. **Entitlements System** (3-4 days)
   - Database schema and migration
   - API updates
   - Testing

2. **Email Notifications** (2-3 days)
   - Automated confirmations
   - Status updates
   
3. **Admin Portal** (2-3 days)
   - Registration management
   - Door-to-door approvals

### 📋 Week 3: Integration & Polish
1. **Payment Integration** (3-4 days)
   - BenjiPays integration
   - Payment tracking

2. **Polish & Testing** (2-3 days)
   - UI/UX improvements
   - Comprehensive testing
   - Performance optimization

## Technical Debt & Improvements

### 1. Code Organization
- Consolidate validation schemas
- Improve type safety across components
- Standardize error handling

### 2. Performance
- Optimize API calls
- Implement proper loading states
- Add request debouncing where needed

### 3. Testing
- Add unit tests for critical business logic
- Expand E2E test coverage
- Add visual regression tests

## Success Metrics

1. **User Experience**
   - Registration completion rate > 80%
   - Average time to complete < 10 minutes
   - Error rate < 5%

2. **Admin Efficiency**
   - Time to process registration < 2 minutes
   - Door-to-door approval time < 24 hours

3. **System Reliability**
   - 99.9% uptime during registration periods
   - Zero data loss incidents

## Next Steps

1. Review and prioritize issues with stakeholders
2. Confirm business requirements for entitlements
3. Get API credentials for BenjiPays
4. Schedule user testing sessions
5. Plan deployment and rollout strategy

---

*Last updated: December 2024*