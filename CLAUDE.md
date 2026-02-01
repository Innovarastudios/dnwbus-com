# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DNWbus.com is a monorepo Next.js 15 application for bus registration and management with three main user experiences:
- **Public Website**: Landing page at `/`
- **Parent Portal**: Registration forms at `/portal` 
- **Admin Portal**: School and route management at `/portal/admin`

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI**: Mantine 7.15 with custom SCSS modules
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Forms**: React Final Form with Valibot validation
- **Admin**: Refine framework with custom Refantine UI
- **Testing**: Cucumber.js E2E with Playwright, Storybook components
- **Monorepo**: pnpm workspaces + Turborepo
- **Monitoring**: Highlight.run integration

## Essential Commands

```bash
# Development
pnpm -F fe dev              # Start dev server on http://localhost:3000
pnpm dev                    # Start all workspaces in dev mode

# Code Quality (ALWAYS run before completing tasks)
pnpm lint                   # Run ESLint + Stylelint
pnpm fix                    # Auto-fix linting issues  
pnpm typecheck              # TypeScript type checking
pnpm prettier:check         # Check code formatting

# Testing
pnpm storybook              # Component development on http://localhost:6006
pnpm -F e2e test            # Run Cucumber E2E tests
pnpm -F e2e test <feature>  # Run specific feature file

# Database
pnpm supabase:codegen       # Generate TypeScript types from database schema
pnpm supabase db push       # Apply migrations to local Supabase
pnpm supabase migration new # Create new migration

# Build
pnpm build                  # Build all workspaces
pnpm -F fe build            # Build frontend only
```

## Project Structure

```
/apps/fe/               # Main Next.js frontend application
├── src/
│   ├── app/           # Next.js App Router pages
│   │   ├── api/       # API endpoints for registration
│   │   ├── portal/    # Parent portal pages
│   │   └── portal/admin/ # Admin portal pages
│   ├── components/    # React components
│   │   ├── admin/     # Refine admin UI components
│   │   ├── fields/    # Form field components
│   │   └── pages/     # Page-level components
│   └── lib/           # Core utilities
│       ├── auth/      # Authentication (Supabase Auth)
│       ├── supabase/  # Database client and services
│       └── registration/ # Registration business logic
/e2e/                  # Cucumber E2E tests with Playwright
/supabase/             # Database migrations and edge functions
```

## Architecture Patterns

### API Routes
- Registration API endpoints in `/src/app/api/registration/`
- Each step has its own endpoint (e.g., `student_info`, `route_selection`)
- Use Supabase service classes for database operations
- Return proper HTTP status codes and error messages

### Database Access
- All database queries go through service classes in `/src/lib/supabase/services/`
- Use generated types from `database.types.ts`
- Example: `SupabaseRegistrationPersistenceService` handles all registration data
- Always use Supabase client from server components when possible

### Form State Management
- Registration forms use React Final Form
- Form data persists to localStorage via `useFormStatePersistence` hook
- Validation with Valibot schemas in form components
- Multi-step forms maintain state across page navigation

### Admin CRUD Operations
- Built with Refine framework
- Resources defined in `/src/app/portal/admin/layout.tsx`
- Custom data provider in `/src/lib/supabase/dataProvider.ts`
- Admin components in `/src/components/admin/`
- Use Refantine UI components for consistency

### Styling
- Use SCSS modules (`.module.scss` files)
- Mantine components for UI consistency
- Global styles in `/src/styles/`
- Design tokens in `_variables.scss`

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
- Highlight.run project ID required (or disable instrumentation for local dev)

## Common Development Tasks

### Adding a New Registration Step
1. Create new form component in `/src/components/pages/registration/`
2. Add API endpoint in `/src/app/api/registration/[step_name]/route.ts`
3. Update form navigation in parent component
4. Add validation schema using Valibot
5. Update database service if new fields are needed

### Creating Admin CRUD Pages
1. Define resource in `/src/app/portal/admin/layout.tsx`
2. Create list/edit/create components in `/src/components/admin/`
3. Follow Refine patterns for data fetching and mutations
4. Use Refantine UI components for consistency

### Running E2E Tests
1. Start local Supabase: `pnpm supabase start`
2. Start frontend: `pnpm -F fe dev`
3. Run tests: `pnpm -F e2e test`
4. Debug specific feature: `pnpm -F e2e test features/registration.feature`

### Working with Database Migrations
1. Create migration: `pnpm supabase migration new <name>`
2. Edit migration file in `/supabase/migrations/`
3. Apply locally: `pnpm supabase db push --local`
4. Regenerate types: `npx supabase gen types typescript --local 2>/dev/null > apps/fe/src/lib/supabase/database.types.ts`
5. Apply to production: `npx supabase db push`

**Note:** The `pnpm supabase:codegen` script does not generate database types — it copies email templates. Use the `npx supabase gen types` command above to regenerate `database.types.ts` from the local Supabase instance. The `2>/dev/null` redirect is required to prevent stderr (Docker pull progress, etc.) from contaminating the output file.

**CRITICAL - registrations_admin_view:** When creating or updating the `registrations_admin_view` in migrations, **NEVER** use `with (security_invoker = true)`. This view joins with `auth.users` which has RLS enabled, and `security_invoker = true` prevents authenticated users from accessing the view (returns empty results). The view maintains security through its WHERE clause that checks for admin role. See migration `20260101230735_fix_admin_views_security_invoker.sql` for correct implementation.

## Third-Party Integrations

### QuickBooks
- Integration for billing and customer management
- Configuration in `/src/lib/quickbooks/`
- Profile table stores QuickBooks customer IDs

### Google Maps
- Used for address autocomplete in registration forms
- Requires `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` environment variable
- Components in `/src/components/fields/AddressAutocomplete/`

### Highlight.run
- Application monitoring and error tracking
- Configured in `next.config.ts` and layout files
- Session recording and performance monitoring enabled

### Upcoming Integrations (per TODO.md)
- BenjiPays for payment processing
- Email notifications via Supabase Edge Functions

## Development Workflow Guidance

- Do not ever start a dev server in-process unless you are asked to. First, check if a server is already running and, if not, provide the command to run the server and wait for me to run it. When the sev server is running, you do not need to run any command to see your changes reflected. You can simply edit a file and then refresh the page

## Development Workflow Warnings

- Do not ever start a dev server without explicit permission. Use the dev server already running on port 3000
- **CRITICAL**: Do not ever run `pnpm supabase db reset` or any destructive database commands (like `DROP DATABASE`, `TRUNCATE`, etc.) without explicit permission from the user. These commands will delete ALL local data including registrations, students, profiles, and other test data that is time-consuming to recreate. For database troubleshooting, use non-destructive approaches like viewing logs with `pnpm supabase status`, checking migration history with `pnpm supabase migration list`, or querying the database directly with `pnpm supabase db shell`

## Memories

- We use pnpm in this monorepo
- We use react-icons in this project