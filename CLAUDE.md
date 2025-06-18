# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DNWbus.com is a Next.js 15 application for bus registration and management with three main user experiences:
- **Public Website**: Landing page at `/`
- **Parent Portal**: Registration forms at `/portal` 
- **Admin Portal**: School and route management at `/portal/admin`

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI**: Mantine 7.15 with custom SCSS modules
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Forms**: React Final Form with Valibot validation
- **Admin**: Refine framework with custom Refantine UI
- **Testing**: Cucumber.js E2E, Storybook components
- **Package Manager**: pnpm

## Essential Commands

```bash
# Development
pnpm dev                    # Start dev server on http://localhost:3000
pnpm build                  # Build for production
pnpm start                  # Start production server

# Code Quality (ALWAYS run before completing tasks)
pnpm lint                   # Run ESLint + Stylelint
pnpm fix                    # Auto-fix linting issues  
pnpm typecheck              # TypeScript type checking
pnpm prettier:check         # Check code formatting

# Testing
pnpm storybook              # Component development
pnpm e2e                    # Run Cucumber E2E tests

# Database
pnpm supabase:codegen       # Generate TypeScript types from database schema
```

## Architecture Patterns

### API Routes
- Registration API endpoints in `/src/app/api/registration/`
- Each step has its own endpoint (e.g., `student_info`, `route_selection`)
- Use Supabase service classes for database operations

### Database Access
- All database queries go through service classes in `/src/lib/supabase/services/`
- Use generated types from `database.types.ts`
- Example: `SupabaseRegistrationPersistenceService` handles all registration data

### Form State Management
- Registration forms use React Final Form
- Form data persists to localStorage via `useFormStatePersistence` hook
- Validation with Valibot schemas in form components

### Admin CRUD Operations
- Built with Refine framework
- Resources defined in `/src/app/portal/admin/layout.tsx`
- Custom data provider in `/src/lib/supabase/dataProvider.ts`
- Admin components in `/src/components/admin/`

### Styling
- Use SCSS modules (`.module.scss` files)
- Mantine components for UI consistency
- Global styles in `/src/styles/`

## Key Business Logic

### Registration Flow
1. Parent info → Student info → Route selection → Schedule → Review → Payment
2. Each step validates and persists data before proceeding
3. Door-to-door service adds conditional fields and pricing

### Pricing Calculation
- Base route price + optional door-to-door fees
- Door-to-door: per-family fee (charged once) + per-student fee
- Calculated in `ReviewStep` and `FinalReview` components

### Authentication
- Supabase Auth with email/password
- Separate parent and admin roles
- Auth context in `/src/lib/auth/context.tsx`

## Database Schema

Key tables:
- `schools`: School information
- `routes`: Bus routes with pricing
- `stops`: Bus stop locations and times
- `parents`: Parent accounts
- `students`: Student registrations
- `registrations`: Links students to routes/stops

See `/docs/MODEL.md` for full schema diagram.

## Development Notes

- Environment variables in `.env.local` (copy from `.env.example`)
- Supabase project required for local development
- Google Maps API key needed for address autocomplete
- Check `/docs/TODO.md` for current project status and pending tasks