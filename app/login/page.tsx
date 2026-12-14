"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const sb = createClient();
    const { error } = await sb.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setErr(error.message);
    else setSent(true);
  }

  return (
    <div className="wrap" style={{ maxWidth: 460, paddingTop: 72 }}>
      <div style={{ marginBottom: 24 }}>
        <BrandLogo href="/" />
      </div>

      <div className="card">
        <span className="eyebrow">Magic link sign-in</span>
        <h1 style={{ fontSize: 26, margin: "0 0 6px" }}>Sign in to HRlayers</h1>
        <p className="muted" style={{ fontSize: 14, margin: "0 0 18px" }}>
          Use your work email to access the AI Draft Scanner and 3 free scans.
        </p>

        {sent ? (
          <div className="notice success" style={{ marginBottom: 0 }}>
            <strong>Check your inbox.</strong> We sent a sign-in link to <strong>{email}</strong>.
          </div>
        ) : (
          <form onSubmit={submit}>
            <label htmlFor="email" style={{ marginTop: 0 }}>Work email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              disabled={busy}
            />
            <div style={{ marginTop: 16 }}>
              <button className="btn" type="submit" style={{ width: "100%" }} disabled={busy}>
                {busy ? "Sending link..." : "Email me a sign-in link"}
              </button>
            </div>
            {err && <p className="err" style={{ marginBottom: 0 }}>{err}</p>}
          </form>
        )}
      </div>

      <p className="muted" style={{ fontSize: 13, marginTop: 18, textAlign: "center" }}>
        By signing in, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </div>
  );
}
