import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { currentUser } from "@/lib/session";
import { admin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";

// Creates an API key for the Gmail extension. Shown once. Only the SHA-256 hash is stored.
export async function POST() {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const key = "hrl_" + randomBytes(24).toString("base64url");
  const hash = createHash("sha256").update(key).digest("hex");
  const { error } = await admin().from("profiles").update({ api_key_hash: hash }).eq("id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ key });
}
