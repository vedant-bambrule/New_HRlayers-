import { createHash } from "crypto";
import { admin } from "./supabase/admin";
import { currentUser } from "./session";

// Accepts either a Bearer API key (used by the Gmail extension) or a web session.
export async function getApiUser(req: Request): Promise<{ id: string } | null> {
  const header = req.headers.get("authorization") || "";
  if (header.startsWith("Bearer hrl_")) {
    const hash = createHash("sha256").update(header.slice(7)).digest("hex");
    const { data } = await admin()
      .from("profiles")
      .select("id")
      .eq("api_key_hash", hash)
      .maybeSingle();
    return data ? { id: data.id as string } : null;
  }
  const { user } = await currentUser();
  return user ? { id: user.id } : null;
}
