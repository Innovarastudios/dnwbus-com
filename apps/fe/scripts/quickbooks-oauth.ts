#!/usr/bin/env tsx
import crypto from 'crypto';
import { createServer } from 'http';
import path from 'path';
import { parse } from 'url';
import dotenv from 'dotenv';
import open from 'open';

// Load environment variables from .env.local
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

// Configuration from environment variables
const CLIENT_ID = process.env.QB_CLIENT_ID;
const CLIENT_SECRET = process.env.QB_CLIENT_SECRET;
const REDIRECT_URI =
  process.env.QB_REDIRECT_URI ||
  'http://localhost:3000/api/auth/quickbooks/callback';
const ENVIRONMENT = process.env.QB_ENVIRONMENT || 'sandbox';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    'Error: QB_CLIENT_ID and QB_CLIENT_SECRET must be set in environment variables',
  );
  process.exit(1);
}

// QuickBooks OAuth URLs
const authorizationBaseUrl =
  ENVIRONMENT === 'production'
    ? 'https://appcenter.intuit.com/connect/oauth2'
    : 'https://sandbox-accounts.platform.intuit.com/v1/openid_connect';

const authorizationUrl = `${authorizationBaseUrl}/authorize`;
const tokenUrl =
  'https://sandbox-oauth.platform.intuit.com/oauth2/v1/tokens/bearer';

// Generate state for security
const state = crypto.randomBytes(16).toString('hex');

// Start local server to handle callback
const server = createServer(async (req, res) => {
  const { pathname, query } = parse(req.url || '', true);

  if (pathname === '/api/auth/quickbooks/callback') {
    const { code, state: returnedState, realmId } = query;

    if (returnedState !== state) {
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end('<h1>Error: Invalid state parameter</h1>');
      return;
    }

    if (!code) {
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end('<h1>Error: No authorization code received</h1>');
      return;
    }

    try {
      // Exchange code for tokens
      const tokenResponse = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: REDIRECT_URI,
        }),
      });

      const tokens = await tokenResponse.json();

      if (tokens.error) {
        throw new Error(
          `Token error: ${tokens.error_description || tokens.error}`,
        );
      }

      // Display results
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <html>
          <head>
            <title>QuickBooks OAuth Success</title>
            <style>
              body { font-family: monospace; padding: 20px; }
              pre { background: #f4f4f4; padding: 15px; border-radius: 5px; }
              .env { background: #e8f5e9; padding: 15px; border-radius: 5px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <h1>✅ QuickBooks OAuth Successful!</h1>
            <p>Company ID (Realm ID): <strong>${realmId}</strong></p>
            
            <h2>Token Response:</h2>
            <pre>${JSON.stringify(tokens, null, 2)}</pre>
            
            <h2>Add these to your .env.local file:</h2>
            <div class="env">
              <pre>QB_ACCESS_TOKEN=${tokens.access_token}
QB_REFRESH_TOKEN=${tokens.refresh_token}
QB_COMPANY_ID=${realmId}</pre>
            </div>
            
            <p>Access token expires in: ${tokens.expires_in} seconds</p>
            <p>You can close this window and return to your terminal.</p>
          </body>
        </html>
      `);

      console.log('\n✅ OAuth successful! Add these to your .env.local:');
      console.log(`QB_ACCESS_TOKEN=${tokens.access_token}`);
      console.log(`QB_REFRESH_TOKEN=${tokens.refresh_token}`);
      console.log(`QB_COMPANY_ID=${realmId}`);

      // Close server after success
      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 5000);
    } catch (error) {
      console.error('Error exchanging code for tokens:', error);
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end(
        `<h1>Error: ${error instanceof Error ? error.message : 'Unknown error'}</h1>`,
      );
    }
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

// Start server and open browser
server.listen(3000, async () => {
  console.log('🚀 OAuth server listening on http://localhost:3000');
  console.log('📋 Using redirect URI:', REDIRECT_URI);

  // Build authorization URL
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    scope: 'com.intuit.quickbooks.accounting',
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    state: state,
  });

  const authUrl = `${authorizationUrl}?${params}`;

  console.log('\n🔗 Opening QuickBooks authorization URL in your browser...');
  console.log("If it doesn't open automatically, visit:");
  console.log(authUrl);

  // Open browser
  try {
    await open(authUrl);
  } catch (error) {
    console.log(
      '\n⚠️  Could not open browser automatically. Please visit the URL above.',
    );
  }

  console.log('\n⏳ Waiting for OAuth callback...');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 OAuth flow cancelled');
  server.close();
  process.exit(0);
});
