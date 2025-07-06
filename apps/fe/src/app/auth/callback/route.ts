import { redirect } from 'next/navigation';
import { type EmailOtpType } from '@supabase/supabase-js';
import { clientFromServerContext } from '@/lib/supabase/server';

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = searchParams.get('next') ?? '/portal';

  if (token_hash && type) {
    const supabase = await clientFromServerContext();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (!error) {
      // For password recovery, redirect to update password page
      if (type === 'recovery') {
        redirect('/update-password');
      }
      // redirect user to specified redirect URL or root of app
      redirect(next);
    }
  }

  // redirect the user to an error page with some instructions
  redirect('/error');
};
