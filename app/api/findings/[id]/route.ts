import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { admin } from "@/lib/supabase/admin";
import { memoPayload } from "@/lib/memos";
import { scoreOf } from "@/lib/review";
import type { Severity } from "@/lib/rules";
export const dynamic = "force-dynamic";

// action: "accept" applies the suggested rewrite, "ignore" dismisses (must-fix needs a reason),
// "reopen" restores a dismissed or accepted flag.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let payload: { action?: unknown; reason?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const { action, reason } = payload;

  const { data: f } = await sb.from("findings").select("*").eq("id", params.id).single();
  if (!f) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data: memo } = await sb.from("memos").select("*").eq("id", f.memo_id).single();
  if (!memo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: string = memo.body;
  let bodyChanged = false;

  if (action === "accept") {
    if (f.rewrite) {
      const exactMatch =
        f.start_idx >= 0 &&
        f.end_idx <= body.length &&
        body.slice(f.start_idx, f.end_idx) === f.quote;
      const idx = exactMatch ? f.start_idx : body.indexOf(f.quote);
      if (idx < 0) {
        return NextResponse.json(
          { error: "This text changed since the review. Edit it by hand, then re-run the review." },
          { status: 409 }
        );
      }
      body = body.slice(0, idx) + f.rewrite + body.slice(idx + f.quote.length);
      bodyChanged = body !== memo.body;

      if (bodyChanged) {
        const delta = f.rewrite.length - f.quote.length;
        const oldEnd = idx + f.quote.length;
        const { data: others } = await sb
          .from("findings")
          .select("id,quote,start_idx,end_idx")
          .eq("memo_id", memo.id)
          .neq("id", f.id);
        for (const o of others ?? []) {
          if (o.start_idx >= oldEnd) {
            await sb
              .from("findings")
              .update({ start_idx: o.start_idx + delta, end_idx: o.end_idx + delta })
              .eq("id", o.id);
          } else if (o.end_idx > idx) {
            const j = body.indexOf(o.quote);
            if (j >= 0) {
              await sb.from("findings").update({ start_idx: j, end_idx: j + o.quote.length }).eq("id", o.id);
            }
          }
        }
      }
    }
    await sb.from("findings").update({ resolution: "accepted" }).eq("id", f.id);
  } else if (action === "ignore") {
    if (f.tier === "must_fix" && (!reason || String(reason).trim().length < 10)) {
      return NextResponse.json(
        { error: "A must-fix flag needs a reason of at least 10 characters to be ignored." },
        { status: 400 }
      );
    }
    await sb
      .from("findings")
      .update({ resolution: "ignored", ignore_reason: reason ? String(reason).trim() : null })
      .eq("id", f.id);
  } else if (action === "reopen") {
    await sb.from("findings").update({ resolution: "open", ignore_reason: null }).eq("id", f.id);
  } else {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  // Recalculate memo score from remaining open flags and clear prior sign-off if text or flags changed.
  const { data: openFindings } = await sb
    .from("findings")
    .select("severity")
    .eq("memo_id", memo.id)
    .eq("resolution", "open");
  const nextScore = scoreOf((openFindings ?? []).map((item) => ({ severity: item.severity as Severity })));

  const memoUpdates: Record<string, unknown> = {
    score: nextScore,
    updated_at: new Date().toISOString(),
  };
  if (bodyChanged) {
    memoUpdates.body = body;
  }
  if (memo.status === "cleared" && (bodyChanged || action === "reopen")) {
    memoUpdates.status = "reviewed";
    memoUpdates.signed_off_by = null;
    memoUpdates.signed_off_at = null;
  }
  await sb.from("memos").update(memoUpdates).eq("id", memo.id);

  await admin().from("audit_log").insert({
    user_id: user.id,
    memo_id: memo.id,
    action: `finding_${action}`,
    detail: { finding_id: f.id, category: f.category, tier: f.tier, reason: reason ?? null },
  });

  return NextResponse.json(await memoPayload(sb, memo.id));
}
