"use client";
import { useState } from "react";

const FAQS = [
  {
    q: "Is HRlayers legal advice?",
    a: "No. HRlayers flags risky wording and suggests safer rewrites. A named human on your team must review every flag, and for legal questions you should consult a licensed employment attorney.",
  },
  {
    q: "Who decides if a memo is ready to send?",
    a: "A named reviewer on your team. You cannot mark a memo cleared while any must-fix flag remains open, and every review, rewrite acceptance, ignore reason, and sign-off is logged.",
  },
  {
    q: "What documents can HRlayers scan?",
    a: "Termination letters, performance improvement plans (PIPs), investigation reports, performance reviews, and sensitive HR emails via the web app or Gmail Chrome extension.",
  },
  {
    q: "Do you store our documents?",
    a: "Documents saved in the web app are stored in your account so you can edit and maintain an audit trail, and you can delete any memo at any time. Scans from the Gmail extension are stateless.",
  },
  {
    q: "Which US employment laws are checked?",
    a: "The deterministic rule library checks federal risk patterns including ADEA (age), ADA and PDA (disability/medical/pregnancy), FMLA (protected leave), Title VII (retaliation, national origin, stereotypes), implied contract promises, and missing termination notices.",
  },
  {
    q: "How does the 3-review free trial work?",
    a: "Sign in with your work email to get 3 full document scans with AI rewrites, rule checks, and sign-off tracking—no credit card required.",
  },
];

export default function FaqSection() {
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 740, margin: "0 auto" }}>
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpenIdx(0);
        }}
        placeholder="Search questions (e.g. legal advice, FMLA, privacy, trial)..."
        style={{ background: "#fff", marginBottom: 16 }}
      />

      {filtered.length === 0 ? (
        <p className="muted" style={{ textAlign: "center" }}>No matching questions found.</p>
      ) : (
        filtered.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div className="faq-item" key={item.q}>
              <button
                type="button"
                className="faq-btn"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
              >
                <span>{item.q}</span>
                <span className="muted" style={{ fontSize: 18 }}>{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && <div className="faq-body">{item.a}</div>}
            </div>
          );
        })
      )}
    </div>
  );
}
