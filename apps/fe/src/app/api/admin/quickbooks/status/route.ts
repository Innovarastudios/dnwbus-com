import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function GET() {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const supabase = await clientFromServerContext();
    
    // Get QuickBooks settings from database
    const { data: settings, error } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error fetching QuickBooks settings:', error);
      return NextResponse.json(
        { error: 'Failed to fetch settings' },
        { status: 500 }
      );
    }
    
    // Check if we have valid settings with tokens
    const connected = !!(settings?.access_token && settings?.refresh_token);
    
    return NextResponse.json({
      connected,
      environment: settings?.environment || 'sandbox',
      companyId: connected ? settings?.company_id : null,
      organizationId: settings?.organization_id || null,
    });
    
  } catch (error) {
    console.error('QuickBooks status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}