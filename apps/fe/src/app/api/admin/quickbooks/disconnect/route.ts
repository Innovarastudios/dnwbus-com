import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function POST() {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const supabase = await clientFromServerContext();
    
    // Get current settings
    const { data: settings, error: fetchError } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (fetchError || !settings) {
      return NextResponse.json(
        { error: 'No QuickBooks connection found' },
        { status: 404 }
      );
    }
    
    // Get client credentials from environment
    const clientId = process.env.QB_CLIENT_ID;
    const clientSecret = process.env.QB_CLIENT_SECRET;
    
    // Optionally revoke tokens with QuickBooks (best practice)
    if ((settings.access_token || settings.refresh_token) && clientId && clientSecret) {
      try {
        const revokeUrl = settings.environment === 'production'
          ? 'https://developer.api.intuit.com/v2/oauth2/tokens/revoke'
          : 'https://sandbox-quickbooks.api.intuit.com/v2/oauth2/tokens/revoke';
        
        const tokenToRevoke = settings.refresh_token || settings.access_token;
        
        await fetch(revokeUrl, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            token: tokenToRevoke,
          }),
        });
      } catch (revokeError) {
        // Log but don't fail if revoke fails
        console.error('Failed to revoke QuickBooks tokens:', revokeError);
      }
    }
    
    // Clear tokens from database
    const { error: updateError } = await supabase
      .from('quickbooks_settings')
      .update({
        access_token: null,
        refresh_token: null,
        company_id: null,
        connected_at: null,
      })
      .eq('id', settings.id);
    
    if (updateError) {
      console.error('Error clearing QuickBooks tokens:', updateError);
      return NextResponse.json(
        { error: 'Failed to disconnect' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('QuickBooks disconnect error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}