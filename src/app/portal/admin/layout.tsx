import { getSession } from "@/lib/supabase/server"
import { notFound } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession();
  if (session?.jwt.user_role !== 'admin') {
    return notFound();
  }

  return <>{children}</>;
}