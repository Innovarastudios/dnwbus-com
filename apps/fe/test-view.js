const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH';

async function testView() {
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  // Sign in as admin user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'tzvi@melamed.biz',
    password: 'password' // You'll need to provide the actual password
  });
  
  if (authError) {
    console.error('Auth error:', authError);
    return;
  }
  
  console.log('Authenticated as:', authData.user.email);
  
  // Query the view
  const { data, error, count } = await supabase
    .from('registrations_admin_view')
    .select('*', { count: 'exact' });
  
  if (error) {
    console.error('Query error:', error);
  } else {
    console.log('Count:', count);
    console.log('Data:', JSON.stringify(data, null, 2));
  }
  
  process.exit(0);
}

testView();
