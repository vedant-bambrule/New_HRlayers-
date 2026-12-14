import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { reviewDocument } from "@/lib/review";
import { checkQuota } from "@/lib/plans";
import { ALLOWED_DOC_TYPES, MAX_MEMO_CHARS } from "@/lib/memos";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Stateless review used by the Gmail extension. Nothing is stored except the usage count.
export async function POST(req: Request) {
  const user = await getApiUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized. Check your API key." }, { status: 401 });

  let payload: { text?: unknown; doc_type?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const text = typeof payload.text === "string" ? payload.text : "";
  const docType = typeof payload.doc_type === "string" && ALLOWED_DOC_TYPES.has(payload.doc_type)
    ? payload.doc_type
    : "termination";

  if (!text.trim()) return NextResponse.json({ error: "No text provided." }, { status: 400 });
  if (text.length > MAX_MEMO_CHARS) return NextResponse.json({ error: "Text is too long." }, { status: 413 });

  const quota = await checkQuota(user.id);
  if (!quota.ok) return NextResponse.json({ error: quota.message }, { status: 402 });

  try {
    const result = await reviewDocument(text, docType);
    await admin().from("audit_log").insert({
      user_id: user.id,
      action: "review_run",
      detail: { source: "extension", findings: result.findings.length },
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error("quick review failed", e);
    return NextResponse.json({ error: "The review engine failed. Please try again." }, { status: 502 });
  }
}
