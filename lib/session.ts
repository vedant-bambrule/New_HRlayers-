import { createClient } from "./supabase/server";

export async function currentUser() {
  const sb = createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  return { sb, user };
}
