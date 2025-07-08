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

    // Get current QuickBooks settings
    const { data: settings, error: settingsError } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (settingsError || !settings || !settings.refresh_token) {
      return NextResponse.json(
        { error: 'No refresh token available' },
        { status: 400 },
      );
    }

    // Prepare token refresh request
    const tokenUrl = 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer';
    
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: settings.refresh_token,
    });

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${process.env.QB_CLIENT_ID}:${process.env.QB_CLIENT_SECRET}`).toString('base64')}`,
      },
      body: params.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Token refresh error:', data);
      return NextResponse.json(
        { error: data.error_description || 'Failed to refresh token' },
        { status: response.status },
      );
    }

    // Update the tokens in the database
    const { error: updateError } = await supabase
      .from('quickbooks_settings')
      .update({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id);

    if (updateError) {
      console.error('Error updating tokens:', updateError);
      return NextResponse.json(
        { error: 'Failed to save new tokens' },
        { status: 500 },
      );
    }

    return NextResponse.json({ 
      message: 'Token refreshed successfully',
      expiresIn: data.expires_in,
    });
  } catch (error) {
    console.error('QuickBooks refresh error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}