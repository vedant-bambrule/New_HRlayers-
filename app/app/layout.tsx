import Link from "next/link";
import type { ReactNode } from "react";
import BrandLogo from "@/components/BrandLogo";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="nav no-print">
        <div className="nav-inner">
          <BrandLogo href="/app" />
          <nav className="nav-links">
            <Link href="/app">AI Draft Scanner</Link>
            <Link href="/app/settings">Settings &amp; billing</Link>
            <a className="btn ghost sm" href="/auth/signout">Sign out</a>
          </nav>
        </div>
      </header>
      <main className="wrap">
        {children}
      </main>
    </>
  );
}
