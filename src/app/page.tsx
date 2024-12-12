import { createClient } from '@/lib/supabase/server';

export default async function Page() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div>
      {user ? (
        <>
          <h1>Hello, {user.email}</h1>
          <a href="/portal">Enter portal</a>
        </>
      ) : (
        <>
          <h1>Hello, world!</h1>
          <a href="login">Login</a>
        </>
      )}
    </div>
  );
}
