# Immediate Fixes Required

## 1. Fix Registration Button (CRITICAL)

### Issue
The register button on the signup form at `/login` is not functional. Users cannot create accounts.

### Debugging Steps
1. Check browser console for JavaScript errors
2. Verify form validation is not blocking submission
3. Check if Supabase Auth is properly initialized
4. Test API endpoint `/api/auth/signup`
5. Ensure button click handler is attached

### Potential Fixes
```typescript
// Check if button has proper onClick handler
<Button type="submit" onClick={handleRegister}>
  Register
</Button>

// Ensure form validation passes
const handleRegister = async () => {
  const isValid = await form.validate();
  if (!isValid) return;
  
  // Submit logic
};

// Check Supabase auth
const { error } = await supabase.auth.signUp({
  email,
  password,
});
```

## 2. Fix Back Button on Final Page

### Location
Final review page before payment submission

### Required Behavior
- Should navigate to previous step in registration flow
- Preserve all form data
- Update progress indicator

### Implementation
```typescript
const handleBack = () => {
  // Save current state
  saveFormState(currentData);
  // Navigate to previous step
  router.push(`/portal/registration/step/${currentStep - 1}`);
};
```

## 3. Fix "Read More" Buttons

### Affected Areas
- Homepage sections
- Policy pages
- Route information

### Options
1. Remove buttons if content is already visible
2. Implement modal/dialog for additional content
3. Link to dedicated pages

## 4. Mobile Button Issues

### Problem
Buttons not responding to touch events on mobile devices

### Solutions
```css
/* Ensure proper touch targets */
button {
  min-height: 44px;
  min-width: 44px;
  touch-action: manipulation;
}

/* Remove delay on mobile */
* {
  -webkit-tap-highlight-color: transparent;
}
```

```typescript
// Use onClick instead of onTouchStart
// Ensure proper event handlers
<Button onClick={(e) => {
  e.preventDefault();
  handleClick();
}}>
```

## 5. Quick Domain Setup

### Temporary Solution
While waiting for full DNS access, consider:

1. **Subdomain approach**:
   - Keep current site at dnwbus.com
   - New site at app.dnwbus.com or register.dnwbus.com
   
2. **Proxy setup**:
   - Route specific paths to new app
   - /portal/* → New app
   - Everything else → Old site

### Required DNS Records
```
A     @        76.76.21.21      (Vercel IP)
A     www      76.76.21.21      (Vercel IP)
CNAME app      cname.vercel-dns.com
TXT   _dkim    [DKIM key]
TXT   @        v=spf1 include:_spf.supabase.com ~all
TXT   _dmarc   v=DMARC1; p=none;
```

## Testing Checklist

### Registration Button
- [ ] Test on desktop browsers (Chrome, Firefox, Safari)
- [ ] Test on mobile browsers (iOS Safari, Chrome Android)
- [ ] Check form validation
- [ ] Verify API response
- [ ] Check email delivery

### Navigation
- [ ] Back button works on all steps
- [ ] Form data persists
- [ ] Progress bar updates correctly

### Mobile
- [ ] All buttons clickable
- [ ] No double-tap required
- [ ] Smooth scrolling
- [ ] Keyboard doesn't cover inputs