import { NextResponse } from 'next/server';
import { clientFromServerContext } from '@/lib/supabase/server';
import { checkAdmin } from '@/lib/auth/utils';
import { createQuickBooksClient, syncParentToQuickBooks } from '@/lib/quickbooks/client';

export async function POST() {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const supabase = await clientFromServerContext();
    
    // Get QuickBooks settings
    const { data: settings, error: settingsError } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (settingsError || !settings || !settings.access_token) {
      return NextResponse.json(
        { error: 'QuickBooks not connected' },
        { status: 400 }
      );
    }
    
    // Create QuickBooks client with database settings
    const qbClient = createQuickBooksClient(settings);
    
    // Get all parents who don't have a QuickBooks customer ID
    const { data: parents, error: parentsError } = await supabase
      .from('parents')
      .select('*, profiles!inner(*)')
      .is('profiles.quickbooks_customer_id', null)
      .limit(50); // Process in batches
    
    if (parentsError) {
      console.error('Error fetching parents:', parentsError);
      return NextResponse.json({ error: 'Failed to fetch parents' }, { status: 500 });
    }
    
    if (!parents || parents.length === 0) {
      return NextResponse.json({ message: 'No customers to sync' });
    }
    
    // Sync each parent to QuickBooks
    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];
    
    for (const parent of parents) {
      try {
        const customerId = await syncParentToQuickBooks(qbClient, parent);
        
        // Update the profile with the QuickBooks customer ID
        await supabase
          .from('profiles')
          .update({ quickbooks_customer_id: customerId })
          .eq('id', parent.id);
        
        successCount++;
      } catch (error) {
        errorCount++;
        errors.push(`Failed to sync ${parent.email}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        console.error(`Error syncing parent ${parent.id}:`, error);
      }
    }
    
    const message = `Synced ${successCount} customers successfully`;
    const fullMessage = errorCount > 0 
      ? `${message}, ${errorCount} failed. Check logs for details.`
      : message;
    
    return NextResponse.json({ 
      message: fullMessage,
      success: successCount,
      errors: errorCount,
      details: errors.length > 0 ? errors : undefined,
    });
    
  } catch (error) {
    console.error('QuickBooks sync error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}