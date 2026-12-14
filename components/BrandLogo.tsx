import Link from "next/link";

export default function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand-logo">
      <span className="brand-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L3 7l9 5 9-5-9-5z" />
          <path d="M3 12l9 5 9-5" />
          <path d="M3 17l9 5 9-5" />
        </svg>
      </span>
      <span className="brand-text">
        <strong>HRlayers</strong>
        <span>First-review risk check</span>
      </span>
    </Link>
  );
}
