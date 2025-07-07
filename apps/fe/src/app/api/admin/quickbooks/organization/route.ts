import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { organizationId, environment } = await request.json();
    
    if (!organizationId || typeof organizationId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid organization ID' },
        { status: 400 }
      );
    }
    
    if (!environment || !['sandbox', 'production'].includes(environment)) {
      return NextResponse.json(
        { error: 'Invalid environment' },
        { status: 400 }
      );
    }
    
    const supabase = await clientFromServerContext();
    
    // Check if settings already exist
    const { data: existing } = await supabase
      .from('quickbooks_settings')
      .select('id')
      .limit(1)
      .single();
    
    if (existing) {
      // Update existing settings
      const { error } = await supabase
        .from('quickbooks_settings')
        .update({ 
          organization_id: organizationId,
          environment: environment,
        })
        .eq('id', existing.id);
      
      if (error) {
        console.error('Error updating QuickBooks settings:', error);
        return NextResponse.json(
          { error: 'Failed to update settings' },
          { status: 500 }
        );
      }
    } else {
      // Create new settings
      const { error } = await supabase
        .from('quickbooks_settings')
        .insert({
          organization_id: organizationId,
          environment: environment,
        });
      
      if (error) {
        console.error('Error creating QuickBooks settings:', error);
        return NextResponse.json(
          { error: 'Failed to create settings' },
          { status: 500 }
        );
      }
    }
    
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('QuickBooks organization error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}