import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { admin } from "@/lib/supabase/admin";
import { memoPayload } from "@/lib/memos";
export const dynamic = "force-dynamic";

// Human sign-off. A memo can only be marked cleared when:
// 1) a review has run on the current text, 2) no must-fix flag is open,
// 3) a named reviewer confirms the not-legal-advice notice.
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let payload: { name?: unknown; acknowledged?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { name, acknowledged } = payload;
  const { data: memo } = await sb.from("memos").select("*").eq("id", params.id).single();
  if (!memo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (memo.score === null || memo.status === "draft") {
    return NextResponse.json({ error: "Run the review on the current text before sign-off." }, { status: 409 });
  }
  if (acknowledged !== true) {
    return NextResponse.json({ error: "Confirm that this is not legal advice and that you reviewed the flags." }, { status: 400 });
  }
  if (!name || String(name).trim().length < 2) {
    return NextResponse.json({ error: "Enter your full name as the reviewer." }, { status: 400 });
  }

  const { data: blockers } = await sb
    .from("findings")
    .select("id")
    .eq("memo_id", memo.id)
    .eq("resolution", "open")
    .eq("tier", "must_fix");
  if (blockers && blockers.length > 0) {
    return NextResponse.json(
      { error: `${blockers.length} must-fix flag(s) are still open. Fix, or ignore with a reason.` },
      { status: 409 }
    );
  }

  await sb
    .from("memos")
    .update({
      status: "cleared",
      signed_off_by: String(name).trim(),
      signed_off_at: new Date().toISOString(),
    })
    .eq("id", memo.id);

  await admin().from("audit_log").insert({
    user_id: user.id,
    memo_id: memo.id,
    action: "signoff",
    detail: { reviewer: String(name).trim() },
  });

  return NextResponse.json(await memoPayload(sb, memo.id));
}
