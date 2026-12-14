import Link from "next/link";
import NotLegalAdvice from "@/components/NotLegalAdvice";

export const metadata = {
  title: "Terms of Service — HRlayers",
};

export default function TermsPage() {
  return (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <p><Link href="/">← Back to HRlayers</Link></p>
      <h1>Terms of Service</h1>
      <p className="muted">Last updated: December 2026</p>

      <NotLegalAdvice />

      <h2>1. Review Aid Only</h2>
      <p>
        HRlayers is an automated writing and compliance-flagging tool. It is not a law firm, does not
        provide legal advice, and does not create an attorney-client relationship. You are solely
        responsible for reviewing any flags, rewrites, and final HR communications with qualified legal
        counsel where appropriate.
      </p>

      <h2>2. Accounts &amp; Subscriptions</h2>
      <p>
        Paid plans are billed monthly via PayPal Subscriptions and renew automatically until cancelled
        through your PayPal account. Plan limits are enforced per account based on monthly or trial
        review usage.
      </p>

      <h2>3. Acceptable Use</h2>
      <p>
        You agree not to abuse API endpoints, circumvent quota controls, or use the service for unlawful
        activity. We may suspend accounts that compromise service availability or security.
      </p>

      <h2>4. Limitation of Liability</h2>
      <p>
        HRlayers is provided &ldquo;as is&rdquo; without warranties of any kind. To the maximum extent
        permitted by law, HRlayers is not liable for employment decisions, claims, or damages arising
        from documents reviewed with the service.
      </p>
    </div>
  );
}

