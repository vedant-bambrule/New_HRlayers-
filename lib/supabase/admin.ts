import { createClient } from "@supabase/supabase-js";

// Service-role client: bypasses RLS. Server-only. Never import in client components.
export function admin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
