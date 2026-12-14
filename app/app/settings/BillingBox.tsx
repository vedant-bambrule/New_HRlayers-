"use client";
import { useState } from "react";

const LABEL: Record<string, string> = {
  free: "Free trial (3 scans)",
  starter: "Starter ($19 / seat / month)",
  team: "Team ($49 / seat / month)",
  enterprise: "Enterprise (custom)",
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
    setBusy(true);
    setErr("");
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error || "Something went wrong");
    window.location.href = data.url;
  }

  async function makeKey() {
    setBusy(true);
    setErr("");
    const res = await fetch("/api/keys", { method: "POST" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(data.error);
    setKey(data.key);
  }

  return (
    <div className="grid2">
      {paymentStatus === "success" && (
        <div className="notice success" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
          PayPal checkout returned. Your plan updates automatically once PayPal&apos;s webhook confirms activation (usually within seconds).
        </div>
      )}
      {paymentStatus === "cancelled" && (
        <div className="notice" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
          PayPal checkout was cancelled. No changes were made to your plan.
        </div>
      )}

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <h2 style={{ fontSize: 19, margin: 0 }}>Subscription plan</h2>
          <span className="tag cleared">{plan.toUpperCase()}</span>
        </div>
        <p style={{ margin: "0 0 6px" }}>
          Current plan: <strong>{LABEL[plan] ?? plan}</strong>
        </p>
        <p className="muted" style={{ fontSize: 13.5, margin: "0 0 14px" }}>
          {limit === null
            ? "Scans: Unlimited"
            : `Scans used: ${used} of ${limit} (${Math.max(0, limit - used)} remaining)`}
        </p>

        <label htmlFor="seats">Seats (review quota multiplier)</label>
        <input
          id="seats"
          type="number"
          min={1}
          max={500}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />

        <div className="row" style={{ marginTop: 14 }}>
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
          <p className="muted" style={{ fontSize: 13, marginTop: 12, marginBottom: 0 }}>
            To switch or cancel an existing subscription without double-billing, manage it in PayPal first.
          </p>
        )}

        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn ghost sm" disabled={busy} onClick={() => go("/api/billing/portal")}>
            Manage in PayPal
          </button>
          <a className="btn ghost sm" href="mailto:hello@hrlayers.com">
            Enterprise (custom)
          </a>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <h2 style={{ fontSize: 19, margin: 0 }}>Gmail extension key</h2>
          <span className={`tag ${hasKey ? "cleared" : ""}`}>{hasKey ? "Active" : "Not generated"}</span>
        </div>
        <p className="muted" style={{ fontSize: 13.5, marginTop: 0 }}>
          Paste this key into the HRlayers Chrome extension the first time you scan in Gmail. Generating a new key replaces the previous one.
        </p>
        <button className="btn" disabled={busy} onClick={makeKey}>
          {hasKey ? "Generate new key" : "Generate API key"}
        </button>
        {key && (
          <div style={{ marginTop: 14 }}>
            <div className="notice" style={{ marginBottom: 10 }}>
              <strong>Copy this key now.</strong> For security, it will not be shown again.
            </div>
            <textarea
              readOnly
              value={key}
              style={{ minHeight: 68, fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13 }}
              onFocus={(e) => e.target.select()}
            />
          </div>
        )}
      </div>

      {err && <p className="err" style={{ gridColumn: "1 / -1", margin: 0 }}>{err}</p>}
    </div>
  );
}
