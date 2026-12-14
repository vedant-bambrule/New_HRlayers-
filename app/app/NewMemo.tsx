"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function NewMemo() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("termination");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch("/api/memos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, doc_type: docType, body }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error || "Could not save");
    router.push(`/app/memos/${data.memo.id}`);
  }

  return (
    <form className="card" onSubmit={create}>
      <h2 style={{ fontSize: 22 }}>New memo</h2>
      <label htmlFor="t">Title</label>
      <input id="t" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Termination: E. Carter" />
      <label htmlFor="d">Document type</label>
      <select id="d" value={docType} onChange={(e) => setDocType(e.target.value)}>
        <option value="termination">Termination letter</option>
        <option value="pip">Performance improvement plan</option>
        <option value="investigation">Investigation report</option>
        <option value="review">Performance review</option>
        <option value="other">Other HR memo</option>
      </select>
      <label htmlFor="b">Paste the draft</label>
      <textarea id="b" required value={body} onChange={(e) => setBody(e.target.value)} style={{ minHeight: 180 }} />
      <div style={{ marginTop: 14 }}>
        <button className="btn" type="submit" disabled={busy}>{busy ? "Saving..." : "Create memo"}</button>
      </div>
      {err && <p className="err">{err}</p>}
    </form>
  );
}
