import { env } from './env';

export const config = {
  supabase: {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  googleMaps: {
    apiKey: env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  },
  highlight: {
    projectId: env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID,
    serviceName: 'dnwbus-com',
  },
};
