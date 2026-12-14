import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { ALLOWED_DOC_TYPES, MAX_MEMO_CHARS } from "@/lib/memos";
export const dynamic = "force-dynamic";

export async function GET() {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await sb
    .from("memos")
    .select("id,title,doc_type,status,score,updated_at")
    .order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ memos: data });
}

export async function POST(req: Request) {
  const { sb, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let payload: { title?: unknown; doc_type?: unknown; body?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const body = typeof payload.body === "string" ? payload.body : "";
  const docType = typeof payload.doc_type === "string" ? payload.doc_type : "termination";

  if (!title || !body.trim()) {
    return NextResponse.json({ error: "Title and document text are required." }, { status: 400 });
  }
  if (body.length > MAX_MEMO_CHARS) {
    return NextResponse.json({ error: `Documents are limited to ${MAX_MEMO_CHARS} characters.` }, { status: 413 });
  }
  if (!ALLOWED_DOC_TYPES.has(docType)) {
    return NextResponse.json({ error: "Invalid document type." }, { status: 400 });
  }

  const { data, error } = await sb
    .from("memos")
    .insert({
      user_id: user.id,
      title: title.slice(0, 200),
      doc_type: docType,
      body,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ memo: data });
}
