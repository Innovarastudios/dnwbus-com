import { z } from 'zod';

// Note: Next.js automatically loads .env files in the correct order:
// 1. .env
// 2. .env.development / .env.production (based on NODE_ENV)
// 3. .env.local
//
// If environment variables are not being loaded, ensure:
// - The .env files are in the root of the monorepo (not in apps/fe)
// - The variables are prefixed with NEXT_PUBLIC_ for client-side access
// - The server has been restarted after adding new variables

const productionSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string(),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string(),
  NEXT_PUBLIC_URL: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().optional(),
  QB_ENVIRONMENT: z.enum(['mock', 'sandbox', 'production']).default('mock'),
  QB_CLIENT_ID: z.string().optional(),
  QB_CLIENT_SECRET: z.string().optional(),
  QB_REDIRECT_URI: z.string().optional(),
  QB_COMPANY_ID: z.string().optional(),
});

const isChromatic = process.env.CHROMATIC === 'true';
const isStorybook = process.env.STORYBOOK === 'true';
const isDev = process.env.NODE_ENV !== 'production';

const shouldAllowMissing = isChromatic || isStorybook || isDev;

export const envSchema = shouldAllowMissing
  ? productionSchema.partial()
  : productionSchema;

export type Env = z.infer<typeof productionSchema>;

// Parse environment variables with better error handling
const envVars = {
  NEXT_PUBLIC_SUPABASE_URL:
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (shouldAllowMissing ? '' : undefined),
  NEXT_PUBLIC_SUPABASE_ANON_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    (shouldAllowMissing ? '' : undefined),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    (shouldAllowMissing ? '' : undefined),
  NEXT_PUBLIC_URL:
    process.env.NEXT_PUBLIC_URL ||
    (shouldAllowMissing ? 'http://localhost:3000' : undefined),
  QB_ENVIRONMENT: process.env.QB_ENVIRONMENT,
  QB_CLIENT_ID: process.env.QB_CLIENT_ID,
  QB_CLIENT_SECRET: process.env.QB_CLIENT_SECRET,
  QB_REDIRECT_URI: process.env.QB_REDIRECT_URI,
  QB_COMPANY_ID: process.env.QB_COMPANY_ID,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
};

// Log missing environment variables in development
if (shouldAllowMissing) {
  const missingVars = Object.entries(envVars)
    .filter(([key, value]) => !value && !key.startsWith('QB_'))
    .map(([key]) => key);

  if (missingVars.length > 0) {
    // Commenting out console.warn to avoid serialization issues in RSC
    // console.warn('⚠️  Missing required environment variables:', missingVars);
    // console.warn('Make sure you have a .env.local file with all required variables.');
    // console.warn('See .env.example for a template.');
  }
}

export const env = envSchema.parse(envVars);
