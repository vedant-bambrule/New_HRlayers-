import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export const metadata = {
  title: "Privacy Policy — HRlayers",
};

export default function PrivacyPage() {
  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <BrandLogo href="/" />
          <div className="nav-links">
            <Link href="/">Home</Link>
            <Link href="/terms">Terms</Link>
            <Link className="btn sm" href="/login" style={{ color: "#fff" }}>Sign in</Link>
          </div>
        </div>
      </header>

      <main className="wrap narrow">
        <div className="card">
          <span className="eyebrow">Legal</span>
          <h1 style={{ marginTop: 0 }}>Privacy Policy</h1>
          <p className="muted">Last updated: December 2026</p>

          <h2>1. Data We Collect</h2>
          <p>
            When you create an account, we store your email address, subscription status, and hashed API key
            (if generated) in Supabase. Documents and review findings you save in the web app are stored in
            your account so you can edit, review, and maintain an audit trail.
          </p>

          <h2>2. Gmail Extension</h2>
          <p>
            The HRlayers Gmail extension only reads the active Gmail compose message body when you click{" "}
            <strong>Scan for Landmines</strong>. Quick scans via the extension are stateless: document text is
            not saved to our database, and only the usage count is logged for plan quota enforcement.
          </p>

          <h2>3. AI Processing</h2>
          <p>
            To perform the Stage 1 wording review, document text is sent to our configured LLM provider via
            OpenRouter. Do not submit regulated personal health or sensitive employee data unless your
            organization&apos;s privacy policies and model-provider data-retention settings permit it.
          </p>

          <h2>4. Deletion &amp; Contact</h2>
          <p>
            You can delete any saved memo and its findings directly from the memo editor at any time. For
            account deletion or privacy questions, contact{" "}
            <a href="mailto:hello@hrlayers.com">hello@hrlayers.com</a>.
          </p>
        </div>
      </main>
    </>
  );
}
