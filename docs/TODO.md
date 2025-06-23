# TODO: Step-by-Step Breakdown to Launch dnwbus-com MVP

## 1. Registration Flow Improvements

### Door-to-Door Service Feature
- [x] **Database Schema**: Add boolean field `is_door_to_door_offered` to route_options table
- [x] **Database Schema**: Add `door_to_door_price_per_family_units` (bigint) to route_options table
- [x] **Database Schema**: Add `door_to_door_price_per_student_units` (bigint) to route_options table
- [x] **Admin Interface**: Update route options admin forms to manage door-to-door settings
  - [x] Add checkbox for "Offer Door-to-Door Service"
  - [x] Add price inputs for per-family and per-student door-to-door fees
  - [x] Update route options list view to show door-to-door availability
- [x] **Registration Form**: Update route option selection to show door-to-door options
  - [x] Display door-to-door availability and pricing clearly
  - [x] Allow selection between standard and door-to-door service
  - [x] Collect door-to-door specific information (pickup address, special instructions)
- [x] **Price Calculation**: Update pricing logic to include door-to-door fees
  - [x] Show breakdown of standard price + door-to-door fees in review steps
  - [x] Handle per-family vs per-student pricing correctly
  - [x] Handle UI for selecting door to door pricing with multiple children

### Other Registration Improvements
- [ ] Make full terms and conditions visible on the review/consent step (not hidden behind a link)
- [ ] Fix "read more" buttons for terms and policies so they display the full content
- [ ] Ensure the "Go Back" button on the final review page works and allows editing before submission
- [ ] Animate scroll to top of page when pressing next button
- [ ] Sync state for agreeing to various terms (terms and conditions, payment policy)

## 2. Automated Notifications
- [ ] Implement automated email notifications for:
    - [ ] Registration confirmation to parents
    - [ ] Registration received notification to admins
    - [ ] Reminders for incomplete registrations
    - [ ] Status updates (e.g., waitlist, approval)

## 3. Billing Integration
- [ ] Integrate with QuickBooks for registration and billing data sync
- [ ] Integrate with BenjiPays for payment processing (not direct payments, but to streamline admin workflow)
- [ ] Ensure billing status is visible to admins and parents

## 4. Admin Portal Enhancements
- [ ] Improve admin UI for managing terms, policies, and route options
- [ ] Add ability for admins to trigger notifications manually if needed

## 5. User Experience & Accessibility
- [ ] Test and improve mobile responsiveness across all flows
- [ ] Add clear error messages and validation for all form steps
- [ ] Ensure accessibility (a11y) best practices are followed

## 6. Security & Privacy
- [ ] Review authentication and authorization for all user types
- [ ] Ensure personal data is protected and only accessible to authorized users
- [ ] Add privacy policy and data handling information to the site

## 7. Final QA & Launch Prep
- [ ] Conduct end-to-end testing of registration, admin, and notification flows
- [ ] Collect feedback from test users and make final adjustments
- [ ] Prepare launch communications and documentation
- [ ] Deploy to production and monitor for issues
- [ ] Fix button color for red buttons

## 8. Future Work (Required Before MVP)

### Entitlements System
The current registration system directly references route options, which means pricing can change after registration. To fix this, we need an entitlements system:

- [ ] **Database Schema**: Create route_option_entitlements table
  - [ ] Link to student within a registration form
  - [ ] Link to route option (for reference)
  - [ ] Store fixed pricing at time of registration (base price, door-to-door fees)
  - [ ] Add door-to-door status field (not_requested, requested, approved, rejected)
  - [ ] Store door-to-door specific data (pickup address, special instructions, admin notes)
- [ ] **Registration Logic**: Update registration to create entitlements instead of direct route option references
- [ ] **Admin Interface**: Create entitlements management interface
  - [ ] View all door-to-door requests
  - [ ] Approve/reject door-to-door requests
  - [ ] Update entitlement pricing if needed
  - [ ] Add admin notes and status updates
- [ ] **Pricing Display**: Update all pricing displays to use entitlement prices instead of current route option prices
- [ ] **Migration**: Create migration to convert existing registrations to use entitlements

> **Note**: This entitlements system is critical because it ensures pricing remains consistent for registered families even if route option prices change later. It also provides the infrastructure needed to manage door-to-door service requests and approvals.

---

This checklist covers all major steps and known issues to address before launching the MVP. Update as tasks are completed or new requirements arise.
