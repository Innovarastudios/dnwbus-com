import { z } from 'zod';

const productionSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string(),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string(),
  NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID: z.string(),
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

export const env = envSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID:
    process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID,
  QB_ENVIRONMENT: process.env.QB_ENVIRONMENT,
  QB_CLIENT_ID: process.env.QB_CLIENT_ID,
  QB_CLIENT_SECRET: process.env.QB_CLIENT_SECRET,
  QB_REDIRECT_URI: process.env.QB_REDIRECT_URI,
  QB_COMPANY_ID: process.env.QB_COMPANY_ID,
});

if (shouldAllowMissing) {
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === 'undefined') {
      console.warn(`Environment variable ${key} is undefined`);
    }
  }
}
