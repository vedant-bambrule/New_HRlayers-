"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DOC_TYPES = [
  { value: "termination", label: "Termination letter" },
  { value: "pip", label: "PIP" },
  { value: "investigation", label: "Investigation report" },
  { value: "review", label: "Performance review" },
  { value: "other", label: "Other HR memo" },
];

export default function NewMemo() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("termination");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [needsPlan, setNeedsPlan] = useState(false);
  const [busy, setBusy] = useState(false);

  async function scanDocument(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setErr("");
    setNeedsPlan(false);

    const label = DOC_TYPES.find((d) => d.value === docType)?.label ?? "HR memo";
    const finalTitle = title.trim() || `${label} — ${new Date().toLocaleDateString()}`;

    const createRes = await fetch("/api/memos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: finalTitle, doc_type: docType, body }),
    });
    const created = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !created?.memo?.id) {
      setBusy(false);
      return setErr(created.error || "Could not save draft.");
    }

    const reviewRes = await fetch(`/api/memos/${created.memo.id}/review`, { method: "POST" });
    if (!reviewRes.ok) {
      const reviewErr = await reviewRes.json().catch(() => ({}));
      setBusy(false);
      if (reviewRes.status === 402) {
        setNeedsPlan(true);
        setErr(reviewErr.error || "Scan limit reached.");
        router.refresh();
        return;
      }
      // Draft is saved; open the memo editor so the user can retry or inspect it.
      router.push(`/app/memos/${created.memo.id}`);
      return;
    }

    router.push(`/app/memos/${created.memo.id}`);
  }

  return (
    <form className="scanner-card" onSubmit={scanDocument}>
      <div className="notice" role="note">
        Submitted text is sent to the configured AI provider for analysis. Remove employee names and confidential details first.
      </div>

      <div className="doc-pills" role="group" aria-label="Document type">
        {DOC_TYPES.map((d) => (
          <button
            key={d.value}
            type="button"
            className={`doc-pill ${docType === d.value ? "active" : ""}`}
            onClick={() => setDocType(d.value)}
            disabled={busy}
          >
            {d.label}
          </button>
        ))}
      </div>

      <textarea
        id="b"
        required
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Paste a termination letter, PIP, performance review, or disciplinary email here..."
        style={{ minHeight: 260 }}
        disabled={busy}
      />

      <div className="row" style={{ justifyContent: "space-between", marginTop: 16 }}>
        <button className="btn scan-btn" type="submit" disabled={busy || !body.trim()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          {busy ? "Scanning..." : "Scan document"}
        </button>

        <input
          id="t"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Optional memo title (auto-named if blank)"
          style={{ maxWidth: 290, background: "#fff", fontSize: 13 }}
          disabled={busy}
        />
      </div>

      {err && (
        <p className="err" style={{ marginTop: 12, marginBottom: 0 }}>
          {err}{" "}
          {needsPlan && (
            <Link href="/app/settings" style={{ marginLeft: 6 }}>
              Upgrade plan →
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
