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

    // Clear all QuickBooks customer IDs from profiles
    const { error: updateError, count } = await supabase
      .from('profiles')
      .update({ quickbooks_customer_id: null })
      .not('quickbooks_customer_id', 'is', null);

    if (updateError) {
      console.error('Error resetting QuickBooks IDs:', updateError);
      return NextResponse.json(
        { error: 'Failed to reset QuickBooks IDs' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message: `Reset ${count || 0} QuickBooks customer IDs. You can now sync again.`,
      count: count || 0,
    });
  } catch (error) {
    console.error('QuickBooks reset error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
