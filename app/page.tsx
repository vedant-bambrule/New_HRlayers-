import Link from "next/link";
import NotLegalAdvice from "@/components/NotLegalAdvice";

export default function Landing() {
  return (
    <>
      <nav className="nav">
        <span className="logo">HRlayers</span>
        <div>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <Link href="/login">Sign in</Link>
        </div>
      </nav>

      <div className="wrap">
        <section className="hero">
          <h1>Catch legal landmines in HR documents before they go out.</h1>
          <p className="lead">
            Termination letters, PIPs, and investigation reports often ship with one risky sentence. HRlayers scans
            the wording, checks it against US employment-law risk rules, and shows a safer rewrite for each flag.
            Your team signs off before the memo is marked cleared.
          </p>
          <div className="row">
            <Link className="btn" href="/login">Start free trial (3 reviews)</Link>
            <a className="btn ghost" href="#how">See how it works</a>
          </div>
        </section>

        <section className="section">
          <h2>Why this matters</h2>
          <div className="grid3">
            <div className="card">
              <strong>Employment attorneys cost $300 to $500 an hour.</strong>
              <p className="muted">Most HR memos never get a legal read. They ship with a grammar check.</p>
            </div>
            <div className="card">
              <strong>One sentence can turn a routine exit into a claim.</strong>
              <p className="muted">"Younger employees," a mention of leave, or a promise of job security can each support a claim.</p>
            </div>
            <div className="card">
              <strong>Vague reasons are hard to defend.</strong>
              <p className="muted">"Poor attitude" with no dates or metrics gives the other side room to argue pretext.</p>
            </div>
          </div>
        </section>

        <section className="section" id="how">
          <h2>How it works</h2>
          <div className="grid3">
            <div className="card"><strong>1. Paste the draft.</strong><p className="muted">Or scan it straight from Gmail with the HRlayers extension.</p></div>
            <div className="card"><strong>2. Review in two stages.</strong><p className="muted">AI reads the wording. Then US law rules check for protected-class, leave, retaliation, and contract risk.</p></div>
            <div className="card"><strong>3. Fix, then sign off.</strong><p className="muted">Accept rewrites or ignore with a reason. A named reviewer clears the memo once no must-fix flags remain.</p></div>
          </div>
        </section>

        <section className="section">
          <h2>What it checks</h2>
          <div className="grid3">
            <div className="card"><strong>Age, disability, and pregnancy language</strong><p className="muted">ADEA, ADA, Pregnancy Discrimination Act.</p></div>
            <div className="card"><strong>Protected leave references</strong><p className="muted">FMLA and state leave laws.</p></div>
            <div className="card"><strong>Retaliation timing</strong><p className="muted">Decisions linked to complaints or requests.</p></div>
            <div className="card"><strong>Implied contract promises</strong><p className="muted">Security promises that can support contract claims.</p></div>
            <div className="card"><strong>Biased and insulting wording</strong><p className="muted">Stereotypes and personal attacks that weaken defensibility.</p></div>
            <div className="card"><strong>Missing elements</strong><p className="muted">Dates, final pay, and benefits or COBRA notices.</p></div>
          </div>
        </section>

        <section className="section" id="pricing">
          <h2>Pricing</h2>
          <div className="grid3">
            <div className="card">
              <strong>Starter</strong>
              <div className="price">$19<span className="muted" style={{fontSize:16}}> / seat / month</span></div>
              <p className="muted">30 reviews per seat per month. For small HR teams.</p>
              <Link className="btn ghost" href="/login">Start Starter</Link>
            </div>
            <div className="card">
              <strong>Team</strong>
              <div className="price">$49<span className="muted" style={{fontSize:16}}> / seat / month</span></div>
              <p className="muted">Unlimited reviews. Audit trail and sign-off history for each memo.</p>
              <Link className="btn" href="/login">Start Team</Link>
            </div>
            <div className="card">
              <strong>Enterprise</strong>
              <div className="price">Custom</div>
              <p className="muted">Volume pricing, SSO, data-retention terms, and a dedicated onboarding call.</p>
              <a className="btn ghost" href="mailto:hello@hrlayers.com">Contact us</a>
            </div>
          </div>
        </section>

        <section className="section faq" id="faq">
          <h2>FAQ</h2>
          <h3>Is this legal advice?</h3>
          <p className="muted">No. HRlayers flags risky wording and suggests rewrites. A human must review every flag. For legal questions, talk to a licensed employment attorney.</p>
          <h3>Who decides if a memo is ready?</h3>
          <p className="muted">A named person on your team. You cannot mark a memo cleared while a must-fix flag is open, and each sign-off is logged.</p>
          <h3>Do you store our documents?</h3>
          <p className="muted">Documents are stored in your account so you can edit and audit them. You can delete any memo at any time. Documents are sent to the AI model only to run the review.</p>
          <h3>Which states are covered?</h3>
          <p className="muted">The rule library covers US federal law. State-specific rules, such as final-pay timing, are flagged for counsel to confirm.</p>
        </section>

        <NotLegalAdvice />
      </div>

      <footer>
        <div className="wrap" style={{padding:0}}>
          <p>© {new Date().getFullYear()} HRlayers. HRlayers is a review aid, not a law firm and not legal advice.</p>
          <p className="row">
            <Link href="/login">Sign in</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </p>
        </div>
      </footer>
    </>
  );
}
