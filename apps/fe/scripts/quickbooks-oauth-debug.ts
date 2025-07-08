#!/usr/bin/env tsx
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

console.log('QuickBooks OAuth Configuration Check:');
console.log('=====================================');
console.log(`QB_ENVIRONMENT: ${process.env.QB_ENVIRONMENT}`);
console.log(`QB_CLIENT_ID: ${process.env.QB_CLIENT_ID}`);
console.log(
  `QB_CLIENT_SECRET: ${process.env.QB_CLIENT_SECRET ? '***' + process.env.QB_CLIENT_SECRET.slice(-4) : 'NOT SET'}`,
);
console.log(`QB_REDIRECT_URI: ${process.env.QB_REDIRECT_URI}`);
console.log(`QB_COMPANY_ID: ${process.env.QB_COMPANY_ID}`);
console.log('');
console.log('To set up QuickBooks OAuth2:');
console.log('1. Go to https://developer.intuit.com/app/developer/dashboard');
console.log('2. Select your app');
console.log('3. Go to "Keys & OAuth" section');
console.log(
  '4. Make sure the redirect URI matches exactly:',
  process.env.QB_REDIRECT_URI,
);
console.log('5. Copy the Client ID and Client Secret to your .env.local');
console.log('');
console.log('For sandbox testing:');
console.log('- Use sandbox company at: https://sandbox.qbo.intuit.com');
console.log(
  '- OAuth URL should be: https://sandbox-quickbooks.api.intuit.com/v2/oauth2/auth',
);
