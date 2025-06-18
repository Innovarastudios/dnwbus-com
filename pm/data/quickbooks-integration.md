# QuickBooks Integration Specification

## Overview
Integration with QuickBooks for automated invoice creation and customer management, with manual Benji Pay processing.

## Invoice Structure

### Registration Fee Invoice
- **Amount**: $100 per child
- **Due Date**: July 15
- **Invoice Date**: 1st of current month

### Monthly Payment Invoices (10 total)
- **Amount**: (Total - Registration Fee) ÷ 10
- **Due Dates**: 1st of each month (Sep-Jun)
- **Invoice Date**: Always 1st of the month (for HST compliance)

### Example
Family with 2 children on BCM route:
- Total: $3,000 (2 × $1,500)
- Invoice 1: $200 (2 × $100) - Due July 15
- Invoices 2-11: $280 each - Due 1st of each month

## Integration Flow

```mermaid
graph TD
    A[Parent Completes Registration] --> B[Create/Update QB Customer]
    B --> C[Generate 11 Invoices]
    C --> D[Send Parent Email]
    C --> E[Send Staff Alert]
    E --> F[Staff Sends via Benji Pay]
    F --> G[Benji Pay Auto-charges]
    G --> H[QB Auto-updates]
    H --> I[Manual Status Update]
```

## API Requirements

### 1. Customer Creation
```javascript
// Check if customer exists by email
// If not, create new customer with:
{
  displayName: "Parent Name",
  email: "parent@email.com",
  phone: "416-xxx-xxxx",
  billAddr: {
    line1: "Address from registration",
    city: "Toronto",
    province: "ON",
    postalCode: "XXX XXX"
  }
}
```

### 2. Invoice Creation
```javascript
// Create 11 invoices with:
{
  customer: customerId,
  invoiceDate: "YYYY-MM-01", // Always 1st
  dueDate: calculated,
  line: [{
    description: "Bus Service - Child Name - Route",
    amount: calculated,
    taxCode: "HST" // 13% Ontario
  }]
}
```

### 3. Email Templates

#### Parent Confirmation
```
Subject: DNW Bus Registration Received

Thank you for registering with DNW Bus Service.

We have received your registration for:
- [List of children and routes]

Total Amount: $X,XXX
Payment Plan: 11 installments

You will receive payment instructions from Benji Pay within 2 business days.

Questions? Contact us at office@dnwbus.com
```

#### Staff Alert
```
Subject: New Registration - Action Required

New registration received:
- Parent: [Name]
- Children: [Count]
- Routes: [List]
- Total: $X,XXX

QuickBooks invoices created. Please process in Benji Pay.
```

## Configuration Requirements

### QuickBooks App Settings
- OAuth2 credentials
- Sandbox/Production toggle
- Company ID
- Tax codes mapping

### Environment Variables
```
QB_CLIENT_ID=xxx
QB_CLIENT_SECRET=xxx
QB_REDIRECT_URI=xxx
QB_ENVIRONMENT=sandbox|production
QB_COMPANY_ID=xxx
```

## Error Handling

- Customer duplicate detection
- Invoice creation failures
- Network timeouts
- Auth token refresh
- Rollback on partial failure

## Testing Checklist

- [ ] Create new customer
- [ ] Update existing customer
- [ ] Generate correct invoice amounts
- [ ] Proper date formatting
- [ ] HST calculation
- [ ] Email delivery
- [ ] Error scenarios