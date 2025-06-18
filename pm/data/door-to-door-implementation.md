# Door-to-Door Service Implementation Guide

## Overview
Door-to-door service is an optional add-on for bus routes that allows pickup/dropoff at the student's home address instead of designated bus stops.

## Business Rules

### Availability
- ✅ Available for High School routes
- ✅ Available for Elementary routes (BCM North, BCM South, BYES+Yesodei)
- ❌ NOT available for Minyan routes
- Subject to availability (limited spots per bus)

### Pricing Structure
| Service Type | Base Fee | Additional Children |
|-------------|----------|-------------------|
| Round Trip | $700 (first child) | $75 per child |
| One-Way | $420 (per family) | $40 per child |

**Important**: Fees are charged PER BUS. If a family has children on multiple buses, they pay the base fee for each bus.

### Example Scenarios
1. **Family with 2 kids on BCM bus**:
   - Round trip: $700 + $75 = $775
   
2. **Family with 1 kid on BCM, 1 on BCH**:
   - Round trip: $700 (BCM) + $700 (BCH) = $1,400

3. **Family with 3 kids on same bus, one-way**:
   - One-way: $420 + $40 + $40 = $500

## Implementation Tasks

### 1. Database Updates ✓
- [x] Add `requested_door_to_door` boolean to students table
- [x] Add door-to-door fields to StudentDto interface
- [x] Update persistence service

### 2. UI Components Needed

#### Route Selection Page
```typescript
// Add to route option display
- Show "Door-to-Door Available" badge
- Display door-to-door pricing info
- Add checkbox: "Add door-to-door service"
```

#### Student Info Form
```typescript
// Conditional fields when door-to-door selected
- Pickup address (if different from home)
- Special instructions textarea
- Availability warning message
```

#### Review & Pricing
```typescript
// Update price calculation
- Base route price
- + Door-to-door fees (per bus logic)
- Show breakdown clearly
```

### 3. Admin Portal Updates
- View door-to-door requests per route
- Capacity management (limit spots)
- Export door-to-door addresses for drivers

### 4. Email Notifications
- Include door-to-door selection in confirmation
- Special instructions for drivers

## Technical Implementation

### API Endpoints
- Update `/api/registration/route_selection` to handle door-to-door flag
- Ensure pricing calculation includes door-to-door fees

### State Management
- Add door-to-door selection to form state
- Persist to localStorage
- Include in final registration payload

### Validation
- Ensure door-to-door only available for eligible routes
- Validate capacity limits
- Handle edge cases (switching routes, removing selection)