import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { admin } from "@/lib/supabase/admin";
import { reviewDocument } from "@/lib/review";
import { checkQuota } from "@/lib/plans";
import { memoPayload } from "@/lib/memos";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: memo } = await sb.from("memos").select("*").eq("id", params.id).single();
  if (!memo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const quota = await checkQuota(user.id);
  if (!quota.ok) return NextResponse.json({ error: quota.message }, { status: 402 });

  let result;
  try {
    result = await reviewDocument(memo.body, memo.doc_type);
  } catch (e) {
    console.error("review failed", e);
    return NextResponse.json({ error: "The review engine failed. Please try again." }, { status: 502 });
  }

  // A fresh review replaces the previous flags for this exact text.
  await sb.from("findings").delete().eq("memo_id", memo.id);
  const rows = result.findings.map((f) => ({ ...f, memo_id: memo.id, user_id: user.id }));
  if (rows.length) {
    const { error } = await sb.from("findings").insert(rows);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await sb
    .from("memos")
    .update({
      score: result.score,
      status: "reviewed",
      signed_off_by: null,
      signed_off_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", memo.id);

  await admin().from("audit_log").insert({
    user_id: user.id,
    memo_id: memo.id,
    action: "review_run",
    detail: { findings: rows.length, score: result.score },
  });

  return NextResponse.json(await memoPayload(sb, memo.id));
}
