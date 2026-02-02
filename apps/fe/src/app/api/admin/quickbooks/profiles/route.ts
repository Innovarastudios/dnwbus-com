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

    // Get all profiles that don't have a QuickBooks customer ID
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, first_name, last_name')
      .is('quickbooks_customer_id', null);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      return NextResponse.json(
        { error: `Failed to fetch profiles: ${profilesError.message}` },
        { status: 500 },
      );
    }

    if (!profiles || profiles.length === 0) {
      return NextResponse.json({
        profiles: [],
        count: 0,
      });
    }

    // Get emails for all profiles
    const profilesWithEmails = await Promise.all(
      profiles.map(async (profile) => {
        const { data: emailData } = await supabase
          .rpc('get_user_email', { user_id: profile.id })
          .single();

        const email = (emailData as { email?: string })?.email || '';

        return {
          id: profile.id,
          displayName: `${profile.first_name} ${profile.last_name}`,
          email: email,
        };
      }),
    );

    return NextResponse.json({
      profiles: profilesWithEmails,
      count: profilesWithEmails.length,
    });
  } catch (error) {
    console.error('QuickBooks profiles error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
