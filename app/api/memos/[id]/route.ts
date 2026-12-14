import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { ALLOWED_DOC_TYPES, MAX_MEMO_CHARS, memoPayload } from "@/lib/memos";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const payload = await memoPayload(sb, params.id);
  if (!payload.memo) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(payload);
}

// Editing the body invalidates the review, findings, and any sign-off.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let patch: { title?: unknown; doc_type?: unknown; body?: unknown };
  try {
    patch = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { data: current } = await sb.from("memos").select("body").eq("id", params.id).single();
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof patch.title === "string") {
    const trimmed = patch.title.trim();
    if (!trimmed) return NextResponse.json({ error: "Title cannot be empty." }, { status: 400 });
    updates.title = trimmed.slice(0, 200);
  }
  if (typeof patch.doc_type === "string") {
    if (!ALLOWED_DOC_TYPES.has(patch.doc_type)) {
      return NextResponse.json({ error: "Invalid document type." }, { status: 400 });
    }
    updates.doc_type = patch.doc_type;
  }

  let bodyChanged = false;
  if (typeof patch.body === "string") {
    if (!patch.body.trim()) return NextResponse.json({ error: "Document text cannot be empty." }, { status: 400 });
    if (patch.body.length > MAX_MEMO_CHARS) {
      return NextResponse.json({ error: `Documents are limited to ${MAX_MEMO_CHARS} characters.` }, { status: 413 });
    }
    if (patch.body !== current.body) {
      bodyChanged = true;
      updates.body = patch.body;
      updates.status = "draft";
      updates.score = null;
      updates.signed_off_by = null;
      updates.signed_off_at = null;
    }
  }

  const { error } = await sb.from("memos").update(updates).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (bodyChanged) {
    await sb.from("findings").delete().eq("memo_id", params.id);
  }
  const payload = await memoPayload(sb, params.id);
  return NextResponse.json(payload);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await sb.from("memos").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
