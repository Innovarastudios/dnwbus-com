import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import { clientFromServerContext } from '@/lib/supabase/server';
import { config } from '@/lib/config';
import crypto from 'crypto';

export async function GET(request: Request) {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    
    if (!organizationId) {
      return NextResponse.json(
        { error: 'Organization ID is required' },
        { status: 400 }
      );
    }
    
    const supabase = await clientFromServerContext();
    
    // Get settings from database
    const { data: settings, error } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .eq('organization_id', organizationId)
      .single();
    
    if (error || !settings) {
      return NextResponse.json(
        { error: 'Settings not found' },
        { status: 404 }
      );
    }
    
    // Generate state for security
    const state = crypto.randomBytes(16).toString('hex');
    
    // Store state in database for validation later
    await supabase
      .from('quickbooks_settings')
      .update({ oauth_state: state })
      .eq('id', settings.id);
    
    // Get client credentials from environment
    const clientId = process.env.QB_CLIENT_ID;
    const clientSecret = process.env.QB_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: 'QuickBooks app not configured' },
        { status: 500 }
      );
    }
    
    // Build QuickBooks OAuth URL
    const environment = settings.environment || 'sandbox';
    const authUrl = environment === 'production'
      ? 'https://appcenter.intuit.com/connect/oauth2'
      : 'https://sandbox-quickbooks.api.intuit.com/v2/oauth2/auth';
    
    const params = new URLSearchParams({
      client_id: clientId,
      scope: 'com.intuit.quickbooks.accounting',
      redirect_uri: config.quickbooks.redirectUri || `${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/admin/quickbooks/callback`,
      response_type: 'code',
      state: state,
      access_type: 'offline',
    });
    
    // Redirect to QuickBooks OAuth
    return NextResponse.redirect(`${authUrl}?${params}`);
    
  } catch (error) {
    console.error('QuickBooks auth error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}