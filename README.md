# DNWBus.com

A modern web application for managing school bus routes and schedules, built with Next.js, Refine, and Supabase.

## Tech Stack

- **Framework**: Next.js 15
- **UI Library**: React 19
- **Admin Framework**: Refine
- **Database**: Supabase (PostgreSQL)
- **UI Components**: Mantine
- **Form Handling**: React Final Form
- **Validation**: Valibot
- **Component Development**: Storybook
- **Package Manager**: pnpm
- **Language**: TypeScript

## Prerequisites

- Node.js 18 or later
- pnpm 8 or later
- Docker (for local Supabase development)
- Git

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/DNWCloud/dnwbus-com.git
   cd dnwbus-com
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your Supabase credentials.

4. Start the local Supabase instance:
   ```bash
   supabase start
   ```
   This will start a local Supabase instance at `http://localhost:54321`.

5. Run database migrations:
   ```bash
   supabase db reset
   ```

6. Start the development server:
   ```bash
   pnpm dev
   ```
   The application will be available at `http://localhost:3000`.

## Development Workflow

### Running Storybook

To develop and test components in isolation:

```bash
pnpm storybook
```
Storybook will be available at `http://localhost:6006`.

### Code Quality

The project uses several tools to maintain code quality:

- ESLint for TypeScript/JavaScript linting
- Stylelint for SCSS linting
- Prettier for code formatting

Run the following commands to check and fix code quality issues:

```bash
# Check for issues
pnpm lint
pnpm prettier:check

# Fix issues
pnpm fix
pnpm fix:prettier
```

### Database Development

The project uses Supabase for the database. The schema is defined in the `supabase/migrations` directory.

To make changes to the database:

1. Create a new migration:
   ```bash
   supabase migration new your_migration_name
   ```

2. Edit the generated SQL file in `supabase/migrations`

3. Apply the migration:
   ```bash
   supabase db reset
   ```

## Project Structure

```
dnwbus-com/
├── src/                    # Source code
│   ├── app/               # Next.js app directory
│   ├── components/        # React components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions and configurations
│   └── types/            # TypeScript type definitions
├── supabase/             # Supabase configuration
│   ├── migrations/       # Database migrations
│   └── seed.sql         # Seed data
├── .storybook/          # Storybook configuration
└── docs/                # Project documentation
```

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

UNLICENSED