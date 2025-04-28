import { Singleton } from "@/lib/client";
import { AuthClient } from "./interface";

const authClient = new Singleton<AuthClient>();

export async function getAuthClient(): Promise<AuthClient> {
  return authClient.currentOrInit(async () => {
    const { SupabaseAuthClient } = await import('../supabase/client');
    return new SupabaseAuthClient();
  });
}
