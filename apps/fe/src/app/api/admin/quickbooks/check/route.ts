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

    // Count profiles with and without QuickBooks IDs
    const { count: withQbId } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .not('quickbooks_customer_id', 'is', null);

    const { count: withoutQbId } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .is('quickbooks_customer_id', null);

    // Get a few examples of profiles with QB IDs
    const { data: examples } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, quickbooks_customer_id')
      .not('quickbooks_customer_id', 'is', null)
      .limit(5);

    return NextResponse.json({
      profilesWithQbId: withQbId || 0,
      profilesWithoutQbId: withoutQbId || 0,
      totalProfiles: (withQbId || 0) + (withoutQbId || 0),
      examples: examples || [],
    });
  } catch (error) {
    console.error('QuickBooks check error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
