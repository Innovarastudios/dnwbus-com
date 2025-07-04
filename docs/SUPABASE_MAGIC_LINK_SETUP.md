# Supabase Magic Link (OTP) Setup Guide

This guide will help you configure Supabase to support magic link authentication for your DNWBus application.

## Prerequisites
- Access to your Supabase project dashboard
- Admin privileges on the project

## Step 1: Enable Email Provider

1. **Navigate to Authentication Settings**
   - Go to your Supabase dashboard: https://app.supabase.com
   - Select your project
   - Click on **Authentication** in the left sidebar
   - Click on **Providers** tab

2. **Ensure Email Provider is Enabled**
   - Find "Email" in the list of providers
   - Make sure the toggle is ON (green)
   - If not enabled, click the toggle to enable it

## Step 2: Configure Email Settings

1. **Go to Email Settings**
   - Still in Authentication section
   - Click on **Email Templates** tab

2. **Configure Magic Link Template**
   - Select "Magic Link" from the template dropdown
   - Ensure the template contains:
   ```
   Subject: Magic Link Login
   
   Body:
   <h2>Magic Link Login</h2>
   <p>Click the link below to log in to your account:</p>
   <p><a href="{{ .ConfirmationURL }}">Log In</a></p>
   <p>This link will expire in 1 hour.</p>
   ```

3. **Configure Confirm Email Template** (if using email confirmation)
   - Select "Confirm signup" from the template dropdown
   - Make sure it's properly configured

## Step 3: Check Auth Settings

1. **Navigate to Auth Settings**
   - Go to **Authentication** → **Settings**

2. **Configure the following settings**:
   - **Enable email confirmations**: Can be ON or OFF depending on your preference
   - **Enable magic link login**: Should be ON (if this option exists)
   - **Disable signup**: Set based on your needs (OFF if you want new users to sign up)

3. **Site URL Configuration**
   - Set **Site URL** to your production URL (e.g., `https://dnwbus.com`)
   - Add **Redirect URLs**:
     ```
     http://localhost:3000/**
     https://dnwbus.com/**
     https://dnwbus.com/portal/**
     ```

## Step 4: Check for Blocking Database Hooks

1. **Navigate to Database Hooks**
   - Go to **Database** in the left sidebar
   - Click on **Webhooks** (or **Database Webhooks**)

2. **Check for Auth-Related Hooks**
   - Look for any hooks on tables in the `auth` schema
   - Specifically check for hooks on:
     - `auth.users`
     - `auth.identities`
     - `auth.sessions`

3. **If you find hooks requiring authorization**:
   - Review what they do
   - Temporarily disable them to test if they're causing the issue
   - If they're essential, modify them to allow OTP operations

## Step 5: Review RLS Policies

1. **Check RLS on Auth Tables**
   - Go to **SQL Editor** in the left sidebar
   - Run this query to check for custom policies:
   ```sql
   SELECT 
     schemaname,
     tablename,
     policyname,
     permissive,
     roles,
     cmd,
     qual,
     with_check
   FROM pg_policies 
   WHERE schemaname = 'auth';
   ```

2. **If you find restrictive policies**, you may need to modify them

## Step 6: Configure Email Service (if using custom SMTP)

1. **Go to Project Settings**
   - Click on **Settings** in the left sidebar
   - Go to **Authentication**

2. **SMTP Settings** (if not using Supabase's default email service)
   - Enable custom SMTP settings
   - Configure your SMTP provider:
     - Host
     - Port
     - Username
     - Password
     - Sender email
     - Sender name

## Step 7: Test Email Delivery

1. **Test with SQL Editor**
   - Go to **SQL Editor**
   - Run this test query:
   ```sql
   SELECT auth.email() AS email_enabled;
   ```

2. **Check Email Logs**
   - Go to **Logs** → **Auth Logs**
   - Filter for email-related events
   - Look for any error messages

## Step 8: Configure Rate Limiting (if needed)

1. **Check Rate Limits**
   - Go to **Settings** → **API**
   - Review rate limiting settings

2. **Adjust if Too Restrictive**
   - Increase limits for auth endpoints if needed
   - Consider your expected usage patterns

## Step 9: Environment Variables

Make sure your application has the correct environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Step 10: Test Magic Link Flow

1. **Test in Development**
   - Try sending a magic link from your local environment
   - Check browser console for errors
   - Check Supabase logs for any issues

2. **Common Issues and Solutions**:

   **Issue**: "Hook requires authorization token"
   - **Solution**: Check for database hooks on auth tables (Step 4)
   
   **Issue**: "Email not configured"
   - **Solution**: Ensure email provider is enabled (Step 1)
   
   **Issue**: "Rate limit exceeded"
   - **Solution**: Adjust rate limits (Step 8)
   
   **Issue**: Emails not being received
   - **Solution**: Check SMTP configuration (Step 6) or email logs

## Alternative: Disable Magic Links Temporarily

If you continue having issues, you can disable magic links and use only password reset:

1. In your code, remove or hide the magic link option
2. Use only the password reset functionality which uses the same email system but different auth flow

## Additional Debugging

1. **Enable Debug Logging**
   - In your Supabase client initialization, add:
   ```typescript
   const supabase = createClient(url, key, {
     auth: {
       debug: true
     }
   })
   ```

2. **Check Supabase Status**
   - Visit https://status.supabase.com
   - Ensure there are no ongoing issues

3. **Contact Support**
   - If issues persist, contact Supabase support with:
     - Your project ID
     - Error messages
     - Steps you've tried

## Security Considerations

- Always use `shouldCreateUser: false` for magic links if you want to prevent unauthorized signups
- Configure proper redirect URLs to prevent open redirects
- Set appropriate token expiration times
- Monitor auth logs for suspicious activity