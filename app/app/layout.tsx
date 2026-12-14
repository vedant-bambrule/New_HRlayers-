import Link from "next/link";
import type { ReactNode } from "react";
import NotLegalAdvice from "@/components/NotLegalAdvice";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="nav">
        <Link href="/app" className="logo">HRlayers</Link>
        <div>
          <Link href="/app">Memos</Link>
          <Link href="/app/settings">Settings and billing</Link>
          <a href="/auth/signout">Sign out</a>
        </div>
      </nav>
      <div className="wrap">
        <NotLegalAdvice />
        {children}
      </div>
    </>
  );
}
