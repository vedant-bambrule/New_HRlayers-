import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import NotLegalAdvice from "@/components/NotLegalAdvice";
import RoiCalculator from "@/components/RoiCalculator";
import FaqSection from "@/components/FaqSection";

const CHECKS = [
  {
    badge: "ADEA · ADA · PDA",
    title: "Age, disability & pregnancy",
    desc: "Flags references to age groups, medical conditions, treatments, or pregnancy in separation or PIP drafts.",
  },
  {
    badge: "FMLA",
    title: "Protected leave timing",
    desc: "Catches mentions of medical, parental, or family leave that could suggest a leave-linked decision.",
  },
  {
    badge: "Title VII · Retaliation",
    title: "Retaliation & complaints",
    desc: "Flags language linking discipline or termination to prior complaints, reports, or accommodations.",
  },
  {
    badge: "Contract risk",
    title: "Implied contract promises",
    desc: "Detects guarantees of job security or permanent employment that undermine at-will status.",
  },
  {
    badge: "Defensibility",
    title: "Vague or biased wording",
    desc: "Highlights subjective labels like \"bad attitude\" or personal insults that weaken performance records.",
  },
  {
    badge: "COBRA · Final pay",
    title: "Missing termination elements",
    desc: "Checks termination drafts for specific incident dates, final paycheck language, and benefits notices.",
  },
];

export default function Landing() {
  return (
    <>
      <div className="top-strip">
        <span>First-review AI + US employment-law checks for HR letters, PIPs, and Gmail drafts</span>
        <span className="strip-pill">3 free scans</span>
      </div>

      <header className="nav">
        <div className="nav-inner">
          <BrandLogo href="/" />
          <nav className="nav-links">
            <a href="#how">How it works</a>
            <a href="#checks">What it checks</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <Link href="/login">Sign in</Link>
            <Link className="btn sm" href="/login" style={{ color: "#fff" }}>Start free trial</Link>
          </nav>
        </div>
      </header>

      <div className="wrap">
        {/* Hero */}
        <section className="hero-grid">
          <div>
            <span className="eyebrow">AI Wording Review + US Law Rules</span>
            <h1 className="hero-title">A clearer first review for sensitive HR language.</h1>
            <p className="hero-lead">
              Termination letters, PIPs, and investigation reports often ship with one risky sentence. HRlayers scans
              your draft in two stages, suggests safer rewrites, and logs named human sign-off before clearance.
            </p>
            <div className="row">
              <Link className="btn" href="/login">Start free trial (3 reviews)</Link>
              <a className="btn ghost" href="#how">See how it works</a>
            </div>
            <div className="trust-row">
              <span>✓ 3 free scans included</span>
              <span>✓ Web app + Gmail extension</span>
              <span>✓ Audit trail &amp; sign-off</span>
            </div>
          </div>

          <div className="mockup-card" aria-label="Sample HRlayers draft review preview">
            <div className="mockup-bar">
              <strong>Termination_Draft.txt</strong>
              <span className="tag high">Score 49/100 · 2 Must Fix</span>
            </div>
            <div className="mockup-doc">
              We are ending your employment effective Friday{" "}
              <mark className="hi">after your complaint</mark> regarding team scheduling, as we move toward{" "}
              <mark className="hi">younger employees</mark> who fit our new workflow.
            </div>
            <div className="flag high" style={{ margin: "0 0 10px" }}>
              <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                <span className="tag high">HIGH</span>
                <span className="tag">Must fix</span>
                <span className="tag">Retaliation · Title VII</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>
                Linking termination timing to a prior complaint creates severe retaliation exposure. State dated performance facts instead.
              </div>
              <div className="mockup-rewrite">
                <strong>Suggested rewrite:</strong> &ldquo;We are ending your employment effective [Date] based on documented missed deadlines on [Dates].&rdquo;
              </div>
            </div>
            <div className="row" style={{ justifyContent: "space-between", fontSize: 12, color: "var(--muted)" }}>
              <span>Sign-off blocked while Must Fix flags are open</span>
              <span>Not legal advice</span>
            </div>
          </div>
        </section>

        {/* Comparison */}
        <section className="section">
          <div className="section-head">
            <span className="eyebrow subtle">Why first review matters</span>
            <h2>A clearer review before a sensitive HR draft is shared.</h2>
            <p>Most HR memos never get an employment-law read—they go out with only a spellcheck.</p>
          </div>

          <div className="grid2">
            <div className="card compare-card">
              <div>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
                  <strong style={{ fontSize: 18 }}>Without first review</strong>
                  <span className="tag high">High exposure</span>
                </div>
                <ul className="compare-list">
                  <li><span style={{ color: "var(--red)" }}>●</span><span>Risky references to age, medical leave, or complaints slip into final emails.</span></li>
                  <li><span style={{ color: "var(--red)" }}>●</span><span>Vague reasons like &ldquo;poor attitude&rdquo; without dates weaken your defense.</span></li>
                  <li><span style={{ color: "var(--red)" }}>●</span><span>No record of who reviewed wording before the letter was delivered.</span></li>
                </ul>
              </div>
              <div className="compare-footer risk">
                <strong>Expensive bottleneck:</strong> $300–$500/hr outside counsel or unreviewed draft risk
              </div>
            </div>

            <div className="card compare-card">
              <div>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
                  <strong style={{ fontSize: 18 }}>With HRlayers</strong>
                  <span className="tag cleared">Structured check</span>
                </div>
                <ul className="compare-list">
                  <li><span style={{ color: "var(--brand)" }}>●</span><span>Two-stage scan combines AI wording review with deterministic US law rules.</span></li>
                  <li><span style={{ color: "var(--brand)" }}>●</span><span>Verbatim quote highlighting paired with factual, job-related rewrites.</span></li>
                  <li><span style={{ color: "var(--brand)" }}>●</span><span>Mandatory human sign-off and audit trail before any memo is marked cleared.</span></li>
                </ul>
              </div>
              <div className="compare-footer safe">
                <strong>Fast first pass:</strong> Clearer drafts in seconds before legal escalation
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Dark Band */}
      <section className="dark-band">
        <div className="wrap" style={{ paddingTop: 0, paddingBottom: 0 }}>
          <div className="section-head">
            <span className="eyebrow" style={{ background: "#1b3326", borderColor: "#2d5540", color: "#9ee2bd" }}>
              Human-in-the-loop architecture
            </span>
            <h2>The review layer between AI draft and final signoff.</h2>
            <p>Every flag points to exact verbatim text and requires a named reviewer to resolve or explain exceptions.</p>
          </div>
          <div className="grid3">
            <div className="dark-card">
              <span className="icon-box">01</span>
              <h3>Verbatim highlights only</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                AI findings are verified against exact document text—hallucinated quotes are automatically discarded.
              </p>
            </div>
            <div className="dark-card">
              <span className="icon-box">02</span>
              <h3>Must-fix clearance gates</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                High-severity flags block clearance until rewritten or ignored with a 10+ character logged justification.
              </p>
            </div>
            <div className="dark-card">
              <span className="icon-box">03</span>
              <h3>Printable audit record</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                Every scan, accepted rewrite, override reason, and sign-off timestamp is preserved in your audit log.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        {/* 3-step workflow */}
        <section className="section" id="how">
          <div className="section-head">
            <span className="eyebrow subtle">How it works</span>
            <h2>From draft to a more informed review.</h2>
            <p>Three steps from raw draft to a cleared, audit-logged HR document.</p>
          </div>
          <div className="grid3">
            <div className="card step-card">
              <span className="step-num">01</span>
              <h3 style={{ margin: "4px 0 8px", fontSize: 18 }}>Paste or scan in Gmail</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                Drop your termination letter, PIP, or investigation report into the AI Draft Scanner—or scan directly from Gmail.
              </p>
            </div>
            <div className="card step-card">
              <span className="step-num">02</span>
              <h3 style={{ margin: "4px 0 8px", fontSize: 18 }}>Review two-stage flags</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                Stage 1 checks tone and context with AI. Stage 2 runs deterministic US federal employment-law rules.
              </p>
            </div>
            <div className="card step-card">
              <span className="step-num">03</span>
              <h3 style={{ margin: "4px 0 8px", fontSize: 18 }}>Fix &amp; sign off</h3>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                Accept safer rewrites in one click, document any override reasons, and record named human sign-off.
              </p>
            </div>
          </div>
        </section>

        {/* What it checks */}
        <section className="section" id="checks" style={{ paddingTop: 16 }}>
          <div className="section-head">
            <span className="eyebrow subtle">Coverage</span>
            <h2>A practical first review for HR drafts.</h2>
            <p>Focused on the wording patterns that most often turn routine HR decisions into legal claims.</p>
          </div>
          <div className="grid3">
            {CHECKS.map((item) => (
              <div className="card" key={item.title}>
                <span className="tag" style={{ marginBottom: 10 }}>{item.badge}</span>
                <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>{item.title}</h3>
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing + ROI */}
        <section className="section" id="pricing">
          <div className="section-head">
            <span className="eyebrow subtle">Pricing</span>
            <h2>Plans for an AI-assisted first review.</h2>
            <p>Start with 3 free document scans. Upgrade anytime via PayPal when your team is ready.</p>
          </div>

          <div className="grid3">
            <div className="card">
              <strong style={{ fontSize: 18 }}>Starter</strong>
              <div className="price">$19<span className="muted" style={{ fontSize: 14, fontWeight: 500 }}> / seat / month</span></div>
              <p className="muted" style={{ fontSize: 14 }}>30 reviews per seat per month. Ideal for solo HR leads and small teams.</p>
              <Link className="btn ghost" href="/login" style={{ width: "100%" }}>Start Starter</Link>
            </div>

            <div className="card pricing-popular">
              <span className="popular-badge">MOST POPULAR</span>
              <strong style={{ fontSize: 18 }}>Team</strong>
              <div className="price">$49<span className="muted" style={{ fontSize: 14, fontWeight: 500 }}> / seat / month</span></div>
              <p className="muted" style={{ fontSize: 14 }}>Unlimited reviews, Gmail extension access, and full sign-off audit trail.</p>
              <Link className="btn" href="/login" style={{ width: "100%" }}>Start Team</Link>
            </div>

            <div className="card">
              <strong style={{ fontSize: 18 }}>Enterprise</strong>
              <div className="price">Custom</div>
              <p className="muted" style={{ fontSize: 14 }}>Volume pricing, custom data-retention terms, and dedicated onboarding.</p>
              <a className="btn ghost" href="mailto:hello@hrlayers.com" style={{ width: "100%" }}>Contact us</a>
            </div>
          </div>

          <RoiCalculator />
        </section>

        {/* FAQ */}
        <section className="section" id="faq">
          <div className="section-head">
            <span className="eyebrow subtle">FAQ</span>
            <h2>Questions about HR draft review.</h2>
            <p>Clear answers on how HRlayers works, data handling, and human sign-off.</p>
          </div>
          <FaqSection />
        </section>

        {/* Bottom CTA */}
        <section className="section" style={{ paddingTop: 12 }}>
          <div className="cta-banner">
            <span className="eyebrow">Ready to scan</span>
            <h2 style={{ fontSize: 32, margin: "0 0 10px" }}>Give sensitive HR drafts a more consistent first review.</h2>
            <p className="muted" style={{ maxWidth: 520, margin: "0 auto 22px" }}>
              Run your first 3 scans free in minutes—no credit card required.
            </p>
            <Link className="btn" href="/login">Start free trial (3 scans)</Link>
          </div>
        </section>

        <NotLegalAdvice />
      </div>

      <footer>
        <div className="wrap" style={{ padding: 0 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <p style={{ margin: 0 }}>© {new Date().getFullYear()} HRlayers. HRlayers is a review aid, not a law firm and not legal advice.</p>
            <div className="row" style={{ gap: 18 }}>
              <Link href="/login">Sign in</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
