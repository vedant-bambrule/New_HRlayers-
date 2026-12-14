"use client";
import { useState } from "react";

const LABEL: Record<string, string> = {
  free: "Free trial (3 reviews)", starter: "Starter ($19 / seat / month)",
  team: "Team ($49 / seat / month)", enterprise: "Enterprise (custom)",
};

type Props = {
  plan: string;
  seats: number;
  hasKey: boolean;
  hasSubscription: boolean;
  used: number;
  limit: number | null;
  paymentStatus: string | null;
};

export default function BillingBox({
  plan,
  seats,
  hasKey,
  hasSubscription,
  used,
  limit,
  paymentStatus,
}: Props) {
  const [qty, setQty] = useState(seats || 1);
  const [key, setKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function go(url: string, body?: object) {
    setBusy(true); setErr("");
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error || "Something went wrong");
    window.location.href = data.url;
  }

  async function makeKey() {
    setBusy(true); setErr("");
    const res = await fetch("/api/keys", { method: "POST" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error);
    setKey(data.key);
  }

  return (
    <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr" }}>
      {paymentStatus === "success" && (
        <div className="notice" style={{ gridColumn: "1 / -1", background: "#eef7f1", borderColor: "#9fd3b4", color: "#14483a" }}>
          PayPal checkout returned. Your plan updates automatically once PayPal&apos;s webhook confirms activation (usually within seconds).
        </div>
      )}
      {paymentStatus === "cancelled" && (
        <div className="notice" style={{ gridColumn: "1 / -1" }}>
          PayPal checkout was cancelled. No changes were made to your plan.
        </div>
      )}
      <div className="card">
        <h2 style={{ fontSize: 20 }}>Plan</h2>
        <p>Current plan: <strong>{LABEL[plan] ?? plan}</strong></p>
        <p className="muted" style={{ fontSize: 14 }}>
          {limit === null
            ? "Reviews: Unlimited"
            : `Reviews used: ${used} of ${limit} (${Math.max(0, limit - used)} remaining)`}
        </p>
        <label htmlFor="seats">Seats (review quota multiplier)</label>
        <input id="seats" type="number" min={1} max={500} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
        <div className="row" style={{ marginTop: 12 }}>
          <button
            className="btn"
            disabled={busy || plan === "starter"}
            onClick={() => go("/api/billing/checkout", { plan: "starter", seats: qty })}
          >
            {plan === "starter" ? "Current: Starter" : "Subscribe to Starter"}
          </button>
          <button
            className="btn"
            disabled={busy || plan === "team"}
            onClick={() => go("/api/billing/checkout", { plan: "team", seats: qty })}
          >
            {plan === "team" ? "Current: Team" : "Subscribe to Team"}
          </button>
        </div>
        {hasSubscription && (
          <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
            To switch or cancel an existing subscription without double-billing, manage it in PayPal first.
          </p>
        )}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn ghost" disabled={busy} onClick={() => go("/api/billing/portal")}>Manage in PayPal</button>
          <a className="btn ghost" href="mailto:hello@hrlayers.com">Enterprise (custom)</a>
        </div>
      </div>
      <div className="card">
        <h2 style={{ fontSize: 20 }}>Gmail extension key</h2>
        <p className="muted" style={{ fontSize: 14 }}>Paste this key into the extension the first time you scan. Generating a new key replaces the old one.</p>
        <button className="btn" disabled={busy} onClick={makeKey}>{hasKey ? "Generate new key" : "Generate key"}</button>
        {key && (
          <>
            <p className="err" style={{ marginTop: 12 }}>Copy it now. It will not be shown again.</p>
            <textarea readOnly value={key} style={{ minHeight: 60 }} onFocus={(e) => e.target.select()} />
          </>
        )}
      </div>
      {err && <p className="err" style={{ gridColumn: "1 / -1" }}>{err}</p>}
    </div>
  );
}
