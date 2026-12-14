"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NotLegalAdvice from "@/components/NotLegalAdvice";

type Finding = {
  id: string;
  source: string;
  severity: "high" | "medium" | "low";
  tier: "must_fix" | "should_fix";
  category: string;
  quote: string;
  start_idx: number;
  end_idx: number;
  explanation: string | null;
  citation: string | null;
  rewrite: string | null;
  resolution: "open" | "accepted" | "ignored";
  ignore_reason: string | null;
};

type Memo = {
  id: string;
  title: string;
  doc_type: string;
  body: string;
  status: "draft" | "reviewed" | "cleared";
  score: number | null;
  signed_off_by: string | null;
  signed_off_at: string | null;
};

const DOC_LABEL: Record<string, string> = {
  termination: "Termination letter",
  pip: "PIP",
  investigation: "Investigation report",
  review: "Performance review",
  other: "Other HR memo",
};

export default function MemoEditor({ memo: initial, findings: initialFindings }: { memo: Memo; findings: Finding[] }) {
  const router = useRouter();
  const [memo, setMemo] = useState<Memo>(initial);
  const [body, setBody] = useState(initial.body);
  const [findings, setFindings] = useState<Finding[]>(initialFindings);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [ack, setAck] = useState(false);
  const [ignoringId, setIgnoringId] = useState<string | null>(null);
  const [ignoreReason, setIgnoreReason] = useState("");

  const open = findings.filter((f) => f.resolution === "open");
  const openMustFix = open.filter((f) => f.tier === "must_fix").length;
  const cleared = memo.status === "cleared";

  async function api(label: string, url: string, init?: RequestInit) {
    setBusy(label);
    setError(null);
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return null;
    }
    return data as { memo: Memo; findings: Finding[] };
  }

  function apply(d: { memo: Memo; findings: Finding[] } | null) {
    if (!d) return;
    setMemo(d.memo);
    setBody(d.memo.body);
    setFindings(d.findings);
  }

  async function saveDraft() {
    return api("save", `/api/memos/${memo.id}`, { method: "PATCH", body: JSON.stringify({ body }) });
  }

  async function runReview() {
    if (body !== memo.body) {
      const saved = await api("save", `/api/memos/${memo.id}`, { method: "PATCH", body: JSON.stringify({ body }) });
      if (!saved) return;
      setMemo(saved.memo);
    }
    apply(await api("review", `/api/memos/${memo.id}/review`, { method: "POST" }));
  }

  async function act(f: Finding, action: "accept" | "ignore" | "reopen", reason?: string) {
    if (action === "ignore" && f.tier === "must_fix" && reason === undefined) {
      setIgnoringId(f.id);
      setIgnoreReason("");
      return;
    }
    if (action === "ignore" && f.tier === "must_fix" && (reason ?? "").trim().length < 10) {
      return setError("A reason of at least 10 characters is required to ignore a must-fix flag.");
    }
    const updated = await api(action, `/api/findings/${f.id}`, {
      method: "PATCH",
      body: JSON.stringify({ action, reason }),
    });
    if (updated) {
      setIgnoringId(null);
      setIgnoreReason("");
      apply(updated);
    }
  }

  async function deleteMemo() {
    if (!window.confirm("Delete this memo permanently? This cannot be undone.")) return;
    setBusy("delete");
    setError(null);
    const res = await fetch(`/api/memos/${memo.id}`, { method: "DELETE" });
    setBusy(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return setError(data.error || "Could not delete memo");
    }
    router.push("/app");
    router.refresh();
  }

  async function signOff() {
    apply(await api("signoff", `/api/memos/${memo.id}/signoff`, {
      method: "POST",
      body: JSON.stringify({ name, acknowledged: ack }),
    }));
  }

  function highlighted(): ReactNode {
    const marks = open
      .filter((f) => f.start_idx >= 0 && f.end_idx <= memo.body.length)
      .sort((a, b) => a.start_idx - b.start_idx);
    const parts: ReactNode[] = [];
    let pos = 0;
    for (const f of marks) {
      if (f.start_idx < pos) continue;
      parts.push(memo.body.slice(pos, f.start_idx));
      parts.push(
        <mark key={f.id} className={f.tier === "must_fix" ? "hi" : "med"} title={f.category}>
          {memo.body.slice(f.start_idx, f.end_idx)}
        </mark>
      );
      pos = f.end_idx;
    }
    parts.push(memo.body.slice(pos));
    return parts;
  }

  return (
    <div>
      <div className="no-print" style={{ marginBottom: 14 }}>
        <Link href="/app" style={{ fontSize: 13.5, textDecoration: "none", fontWeight: 600 }}>
          ← Back to AI Draft Scanner
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 20, padding: "18px 22px" }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: "0 0 6px", fontSize: 24 }}>{memo.title}</h1>
            <div className="row" style={{ gap: 8 }}>
              <span className="tag">{DOC_LABEL[memo.doc_type] ?? memo.doc_type}</span>
              <span className={`tag ${cleared ? "cleared" : memo.status === "reviewed" ? "medium" : ""}`}>
                {cleared ? "Cleared" : memo.status === "reviewed" ? "Needs sign-off" : "Draft"}
              </span>
            </div>
          </div>
          <div className="row">
            {memo.score !== null && (
              <div className="score-pill">
                {memo.score}
                <span className="muted" style={{ fontSize: 14, fontWeight: 600 }}>/100</span>
              </div>
            )}
            {cleared && (
              <button className="btn ghost sm no-print" type="button" onClick={() => window.print()}>
                Print / Save PDF
              </button>
            )}
            <button className="btn danger sm no-print" type="button" disabled={!!busy} onClick={deleteMemo}>
              {busy === "delete" ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>

      {error && <p className="err">{error}</p>}

      <div className="row" style={{ alignItems: "flex-start", gap: 20 }}>
        <div className="card" style={{ flex: "3 1 540px" }}>
          <div className="notice no-print" role="note">
            Submitted text is sent to the configured AI provider for analysis. Remove employee names and confidential details first.
          </div>

          <label htmlFor="body" style={{ marginTop: 0 }}>Document text</label>
          <textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} disabled={cleared} />
          <div className="row no-print" style={{ marginTop: 12 }}>
            <button className="btn scan-btn" onClick={runReview} disabled={!!busy || cleared || !body.trim()}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              {busy === "review" ? "Scanning..." : memo.score === null ? "Scan document" : "Re-scan document"}
            </button>
            <button
              className="btn ghost"
              onClick={async () => apply(await saveDraft())}
              disabled={!!busy || body === memo.body || cleared}
            >
              Save edits
            </button>
          </div>

          <h2 style={{ fontSize: 17, margin: "22px 0 10px" }}>Highlighted preview</h2>
          <div className="preview">{highlighted()}</div>
        </div>

        <div style={{ flex: "2 1 360px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
              <h2 style={{ fontSize: 18, margin: 0 }}>Risk flags</h2>
              <span className={`tag ${openMustFix > 0 ? "high" : "cleared"}`}>{open.length} open</span>
            </div>

            {findings.length === 0 && memo.score === null && (
              <p className="muted" style={{ margin: "8px 0 0" }}>Run a scan to review flags and rewrites.</p>
            )}
            {findings.length === 0 && memo.score !== null && (
              <p className="muted" style={{ margin: "8px 0 0" }}>No risk flags found. Ready for human sign-off.</p>
            )}

            {findings.map((f) => (
              <div key={f.id} className={`flag ${f.severity} ${f.resolution !== "open" ? "done" : ""}`}>
                <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                  <span className={`tag ${f.severity}`}>{f.severity.toUpperCase()}</span>
                  <span className="tag">{f.tier === "must_fix" ? "Must fix" : "Should fix"}</span>
                  <span className="tag">{f.source === "ai" ? "AI review" : "US law rule"}</span>
                </div>
                <strong style={{ display: "block", fontSize: 14.5 }}>{f.category}</strong>
                <p style={{ margin: "6px 0", fontStyle: "italic", fontSize: 13.5 }}>&ldquo;{f.quote}&rdquo;</p>
                {f.explanation && <p className="muted" style={{ fontSize: 13, margin: "6px 0" }}>{f.explanation}</p>}
                {f.citation && <p className="muted" style={{ fontSize: 12, margin: "4px 0" }}>Reference: {f.citation}</p>}
                {f.rewrite && (
                  <p style={{ fontSize: 13, background: "var(--brand-soft)", border: "1px solid #c5e1cf", padding: "8px 10px", borderRadius: 8, margin: "8px 0 0" }}>
                    <strong>Suggested:</strong> {f.rewrite}
                  </p>
                )}
                {f.resolution === "open" && !cleared && ignoringId !== f.id && (
                  <div className="row no-print" style={{ marginTop: 10, gap: 8 }}>
                    {f.rewrite && (
                      <button className="btn sm" disabled={!!busy} onClick={() => act(f, "accept")}>
                        Accept rewrite
                      </button>
                    )}
                    <button className="btn ghost sm" disabled={!!busy} onClick={() => act(f, "ignore")}>
                      Ignore
                    </button>
                  </div>
                )}
                {f.resolution === "open" && !cleared && ignoringId === f.id && (
                  <div className="no-print" style={{ marginTop: 10 }}>
                    <input
                      placeholder="Why is this safe to keep? (min 10 chars, audit-logged)"
                      value={ignoreReason}
                      onChange={(e) => setIgnoreReason(e.target.value)}
                    />
                    <div className="row" style={{ marginTop: 8, gap: 8 }}>
                      <button className="btn sm" disabled={!!busy} onClick={() => act(f, "ignore", ignoreReason)}>
                        Confirm ignore
                      </button>
                      <button className="btn ghost sm" disabled={!!busy} onClick={() => setIgnoringId(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
                {f.resolution === "accepted" && <p className="muted" style={{ fontSize: 12.5, margin: "8px 0 0" }}>Accepted rewrite.</p>}
                {f.resolution === "ignored" && (
                  <p className="muted" style={{ fontSize: 12.5, margin: "8px 0 0" }}>
                    Ignored{f.ignore_reason ? `: ${f.ignore_reason}` : ""}{" "}
                    {!cleared && (
                      <button className="btn ghost sm" style={{ marginLeft: 6 }} onClick={() => act(f, "reopen")}>
                        Reopen
                      </button>
                    )}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>Human sign-off</h2>
            {cleared ? (
              <p style={{ margin: 0 }}>
                Cleared by <strong>{memo.signed_off_by}</strong> on{" "}
                {memo.signed_off_at && new Date(memo.signed_off_at).toLocaleString()}.
              </p>
            ) : (
              <>
                <p className="muted" style={{ fontSize: 13.5, marginTop: 0 }}>
                  {memo.score === null
                    ? "Run a scan first."
                    : openMustFix > 0
                      ? `${openMustFix} must-fix flag(s) must be fixed or ignored with a reason before clearance.`
                      : "No must-fix flags open. A named reviewer can now clear this memo."}
                </p>
                <label htmlFor="rname">Reviewer full name</label>
                <input id="rname" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jordan Lee" />
                <label className="row" style={{ fontWeight: 400, marginTop: 12, alignItems: "flex-start", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={ack}
                    onChange={(e) => setAck(e.target.checked)}
                    style={{ width: "auto", marginTop: 4 }}
                  />
                  <span style={{ fontSize: 13.5 }}>I understand this is not legal advice, and I reviewed each flag.</span>
                </label>
                <div style={{ marginTop: 14 }}>
                  <button
                    className="btn"
                    style={{ width: "100%" }}
                    disabled={!!busy || memo.score === null || openMustFix > 0 || !ack || name.trim().length < 2}
                    onClick={signOff}
                  >
                    {busy === "signoff" ? "Saving..." : "Mark as cleared"}
                  </button>
                </div>
              </>
            )}
          </div>

          <NotLegalAdvice />
        </div>
      </div>
    </div>
  );
}
