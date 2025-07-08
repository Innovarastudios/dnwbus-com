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
  console.error(
    'Run: pnpm --filter fe exec tsx scripts/quickbooks-oauth-debug.ts',
  );
  process.exit(1);
}

// QuickBooks OAuth2 URLs (using correct v2 endpoints)
const DISCOVERY_URL =
  ENVIRONMENT === 'production'
    ? 'https://developer.api.intuit.com/.well-known/openid_configuration'
    : 'https://developer.api.intuit.com/.well-known/openid_sandbox_configuration';

// Direct URLs (fallback if discovery fails)
const AUTH_URL =
  ENVIRONMENT === 'production'
    ? 'https://appcenter.intuit.com/connect/oauth2'
    : 'https://sandbox-quickbooks.api.intuit.com/v2/oauth2/auth';

const TOKEN_URL =
  ENVIRONMENT === 'production'
    ? 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer'
    : 'https://sandbox-quickbooks.api.intuit.com/v2/oauth2/tokens/bearer';

// Generate state for security
const state = crypto.randomBytes(16).toString('hex');

// Start local server to handle callback
const server = createServer(async (req, res) => {
  const { pathname, query } = parse(req.url || '', true);

  if (pathname === '/api/auth/quickbooks/callback') {
    const {
      code,
      state: returnedState,
      realmId,
      error,
      error_description,
    } = query;

    if (error) {
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end(
        `<h1>OAuth Error: ${error}</h1><p>${error_description || 'No description provided'}</p>`,
      );
      console.error('OAuth error:', error, error_description);
      return;
    }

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
      console.log('Exchanging code for tokens...');
      console.log('Token URL:', TOKEN_URL);

      // Exchange code for tokens
      const tokenResponse = await fetch(TOKEN_URL, {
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

      const responseText = await tokenResponse.text();
      let tokens;

      try {
        tokens = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse token response:', responseText);
        throw new Error(`Invalid token response: ${responseText}`);
      }

      if (!tokenResponse.ok || tokens.error) {
        throw new Error(
          `Token error: ${tokens.error_description || tokens.error || responseText}`,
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
              pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
              .env { background: #e8f5e9; padding: 15px; border-radius: 5px; margin-top: 20px; }
              button { background: #0077c5; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px; }
            </style>
          </head>
          <body>
            <h1>✅ QuickBooks OAuth Successful!</h1>
            <p>Company ID (Realm ID): <strong>${realmId}</strong></p>
            
            <h2>Token Response:</h2>
            <pre>${JSON.stringify(tokens, null, 2)}</pre>
            
            <h2>Add these to your .env.local file:</h2>
            <div class="env">
              <pre id="envVars">QB_ACCESS_TOKEN=${tokens.access_token}
QB_REFRESH_TOKEN=${tokens.refresh_token}
QB_COMPANY_ID=${realmId}</pre>
              <button onclick="navigator.clipboard.writeText(document.getElementById('envVars').textContent).then(() => alert('Copied to clipboard!'))">
                Copy to Clipboard
              </button>
            </div>
            
            <p>Access token expires in: ${tokens.expires_in} seconds (${Math.round(tokens.expires_in / 60)} minutes)</p>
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
const PORT = new URL(REDIRECT_URI).port || 3000;
server.listen(PORT, async () => {
  console.log(`🚀 OAuth server listening on http://localhost:${PORT}`);
  console.log('📋 Using redirect URI:', REDIRECT_URI);
  console.log('🌍 Environment:', ENVIRONMENT);

  // Build authorization URL with proper parameters
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    scope: 'com.intuit.quickbooks.accounting',
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    state: state,
    access_type: 'offline', // Request refresh token
  });

  const authUrl = `${AUTH_URL}?${params}`;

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
  console.log('\nTroubleshooting:');
  console.log(
    '- Make sure your app redirect URI in QuickBooks matches:',
    REDIRECT_URI,
  );
  console.log('- Ensure your app is in development/sandbox mode');
  console.log('- Check that your Client ID and Secret are correct');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 OAuth flow cancelled');
  server.close();
  process.exit(0);
});
