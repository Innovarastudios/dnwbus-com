# DNWbus.com Deployment & Services Guide

## Overview

This document explains how the DNWbus.com website is hosted and maintained, including the various online services that make it work. Think of these services as different utilities (like electricity, water, and phone) that work together to keep the website running.

## Core Services

### 1. Vercel - Website Hosting
**What it does:** Vercel is like the property where our website "lives" on the internet. When someone types dnwbus.com into their browser, Vercel delivers the website to them.

**Key Points:**
- Automatically updates the website whenever changes are made
- Provides fast loading times by serving the website from locations around the world

**Free Plan:**
- Should be sufficient for our needs
- Suitable for moderate traffic websites

### 2. Supabase - Database & User Management
**What it does:** Supabase provides our database (stores all parent accounts, student registrations, bus routes, and schedules) and manages user authentication (handles all user logins and passwords).

**Key Points:**
- Stores all registration data securely
- Manages who can log in and what they can see
- Handles notifications for new users and forgotten password, magic links (but not sending the emails)

**Important Warning - Free Plan:**
- **Auto-sleep feature:** If unused for 2 weeks, the database "goes to sleep" and needs to be manually woken up
- Like a computer going into hibernation mode - data is safe but needs reactivation
- 500MB database storage (about 50,000 registrations)
- 2GB file storage for documents/images
- 50,000 monthly active users
- **No automatic backups** - must be done manually

**Pro Plan ($25/month):**
- No auto-sleep - always available
- 8GB database storage
- 100GB file storage
- Unlimited users
- **Automatic daily backups** (7 days retention)

### 3. GitHub - Code Storage & Version Control
**What it does:** GitHub is like a safety deposit box for the website's code. It keeps track of every change made and allows multiple people to work on the website without interfering with each other.

**Key Points:**
- Stores the website's source code securely
- Tracks all changes with ability to undo mistakes
- Enables collaboration between developers

**Free Plan:**
- Sufficient for most projects
- Unlimited public/private repositories

### 4. Resend - Email Service
**What it does:** Resend handles sending emails - confirmation emails, password resets, and notifications to parents.

**Key Points:**
- Ensures emails are delivered reliably
- Prevents emails from going to spam
- Tracks if emails were opened

**Free Plan Limits:**
- 3,000 emails per month
- 100 emails per day maximum

**Pro Plan ($20/month):**
- 50,000 emails per month
- 10,000 emails per day
- Priority delivery

## How These Services Work Together

1. **When a parent visits the website:**
   - Vercel delivers the web pages to their browser
   - The website connects to Supabase to show available routes and schedules

2. **When a parent creates an account:**
   - Account information is saved in Supabase
   - Supabase triggers Resend to send a welcome/verification email

3. **When a parent registers their child:**
   - The registration form saves data to Supabase
   - Our code running on Vercel sends a confirmation email through Resend

4. **When administrators make updates:**
   - They use the admin dashboard on the website
   - Changes (new routes, schedules, etc.) are saved directly to Supabase
   - Updates appear immediately on the website

5. **When developers change the code:**
   - They create a "branch" in GitHub (like a separate workspace)
   - Vercel automatically creates a preview website for testing
   - Once tested and approved, the code is merged into the "main" branch
   - Vercel automatically deploys the updated code to the live website

## Monthly Cost Summary

### Current (Free Plans):
- **Total:** $0/month
- **Limitations:** 
  - Database sleeps after 2 weeks of inactivity
  - Limited to 3,000 emails/month (100 per day maximum)
  - No automatic database backups

### Recommended for Production (Pro Plans):
- **Vercel:** Free (sufficient)
- **Supabase Pro:** $25/month (prevents sleep, includes daily backups)
- **Resend Pro:** $20/month (10,000 emails/day vs 100/day limit)
- **GitHub:** Free (sufficient)
- **Total:** $45/month

## Important Maintenance Notes

1. **Database Wake-Up:** If the website shows errors after a quiet period, the Supabase database may need to be "woken up" through their dashboard.

2. **Email Limits:** Monitor email usage to ensure you don't exceed monthly limits, especially during registration periods.

3. **Traffic Monitoring:** Check Vercel dashboard monthly to ensure you're within data transfer limits.

4. **Regular Backups:** While Supabase Pro includes automatic backups, consider downloading registration data monthly for extra safety.

## Getting Help

Each service provides customer support:
- **Vercel:** support.vercel.com
- **Supabase:** supabase.com/support
- **GitHub:** support.github.com
- **Resend:** resend.com/support

For technical assistance with the DNWbus.com implementation, contact your development team with the service name and any error messages you're seeing.