import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "HRlayers: legal risk review for HR documents",
  description:
    "Catch discrimination, retaliation, leave, and implied-contract risk in termination letters and PIPs before they go out. Human sign-off required.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
