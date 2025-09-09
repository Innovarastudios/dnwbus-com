import { config } from '@/lib/config';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const realmId = searchParams.get('realmId');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (error) {
      return new Response(
        `
        <html>
          <head>
            <title>QuickBooks OAuth Error</title>
            <style>
              body { font-family: monospace; padding: 20px; }
              h1 { color: #dc3545; }
            </style>
          </head>
          <body>
            <h1>OAuth Error</h1>
            <p>${error}: ${errorDescription || 'Unknown error'}</p>
            <p>You can close this window.</p>
            <script>setTimeout(() => window.close(), 5000);</script>
          </body>
        </html>
      `,
        {
          headers: { 'Content-Type': 'text/html' },
        },
      );
    }

    if (!code || !state) {
      return new Response('Missing authorization code or state', {
        status: 400,
      });
    }

    const supabase = await clientFromServerContext();

    // Validate state
    const { data: settings, error: settingsError } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .eq('oauth_state', state)
      .single();

    if (settingsError || !settings) {
      return new Response('Invalid state parameter', { status: 400 });
    }

    // Get client credentials from environment
    const clientId = process.env.QB_CLIENT_ID;
    const clientSecret = process.env.QB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return new Response('QuickBooks app not configured', { status: 500 });
    }

    // Exchange code for tokens
    // Both sandbox and production use the same OAuth token endpoint
    const tokenUrl =
      'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer';

    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri:
          config.quickbooks.redirectUri ||
          `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/admin/quickbooks/callback`,
      }),
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok || tokens.error) {
      console.error('Token exchange error:', {
        status: tokenResponse.status,
        statusText: tokenResponse.statusText,
        tokens,
        tokenUrl,
        redirectUri:
          config.quickbooks.redirectUri ||
          `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/admin/quickbooks/callback`,
      });
      return new Response(
        `
        <html>
          <head>
            <title>QuickBooks OAuth Error</title>
            <style>
              body { font-family: monospace; padding: 20px; }
              h1 { color: #dc3545; }
            </style>
          </head>
          <body>
            <h1>Token Exchange Error</h1>
            <p>${tokens.error_description || tokens.error || 'Failed to obtain tokens'}</p>
            <details style="margin-top: 20px;">
              <summary>Debug Information</summary>
              <pre style="background: #f4f4f4; padding: 10px; overflow: auto;">
Status: ${tokenResponse.status}
Status Text: ${tokenResponse.statusText}
Token URL: ${tokenUrl}
Redirect URI: ${config.quickbooks.redirectUri || `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/admin/quickbooks/callback`}
Client ID: ${clientId ? clientId.substring(0, 10) + '...' : 'Not set'}
Environment: ${settings.environment}

Response:
${JSON.stringify(tokens, null, 2)}
              </pre>
            </details>
            <p>You can close this window.</p>
          </body>
        </html>
      `,
        {
          headers: { 'Content-Type': 'text/html' },
        },
      );
    }

    // Update settings with tokens
    const { error: updateError } = await supabase
      .from('quickbooks_settings')
      .update({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        company_id: realmId,
        connected_at: new Date().toISOString(),
        oauth_state: null, // Clear state after use
      })
      .eq('id', settings.id);

    if (updateError) {
      console.error('Error updating tokens:', updateError);
      return new Response('Failed to save tokens', { status: 500 });
    }

    // Return success page
    return new Response(
      `
      <html>
        <head>
          <title>QuickBooks Connected</title>
          <style>
            body { font-family: monospace; padding: 20px; }
            h1 { color: #28a745; }
            pre { background: #f4f4f4; padding: 15px; border-radius: 5px; }
          </style>
        </head>
        <body>
          <h1>✅ QuickBooks Connected Successfully!</h1>
          <p>Organization: <strong>${settings.organization_id}</strong></p>
          <p>Company ID: <strong>${realmId}</strong></p>
          <p>Access token expires in: ${tokens.expires_in} seconds</p>
          <p>You can close this window and return to the admin panel.</p>
          <script>
            // Notify parent window
            if (window.opener) {
              window.opener.postMessage({ type: 'quickbooks-connected' }, '*');
            }
            // Auto-close after 3 seconds
            setTimeout(() => window.close(), 3000);
          </script>
        </body>
      </html>
    `,
      {
        headers: { 'Content-Type': 'text/html' },
      },
    );
  } catch (error) {
    console.error('QuickBooks callback error:', error);
    return new Response('Internal server error', { status: 500 });
  }
}
