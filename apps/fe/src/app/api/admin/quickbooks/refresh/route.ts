import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import { refreshQuickBooksToken } from '@/lib/quickbooks/client';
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

    const result = await refreshQuickBooksToken(supabase, {
      id: settings.id,
      access_token: settings.access_token ?? '',
      refresh_token: settings.refresh_token ?? undefined,
      company_id: settings.company_id ?? '',
      environment: settings.environment,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to refresh token' },
        { status: 400 },
      );
    }

    return NextResponse.json({
      message: 'Token refreshed successfully',
    });
  } catch (error) {
    console.error('QuickBooks refresh error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
