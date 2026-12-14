import type { createClient } from "./supabase/server";

type Db = ReturnType<typeof createClient>;

export const MAX_MEMO_CHARS = 30000;
export const ALLOWED_DOC_TYPES = new Set(["termination", "pip", "investigation", "review", "other"]);

// Returns the memo and its findings in one payload, for the UI to refresh from.
export async function memoPayload(sb: Db, memoId: string) {
  const { data: memo } = await sb.from("memos").select("*").eq("id", memoId).single();
  const { data: findings } = await sb
    .from("findings")
    .select("*")
    .eq("memo_id", memoId)
    .order("start_idx");
  return { memo, findings: findings ?? [] };
}
