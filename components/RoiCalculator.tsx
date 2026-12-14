"use client";
import { useState } from "react";
import Link from "next/link";

export default function RoiCalculator() {
  const [draftsPerMonth, setDraftsPerMonth] = useState(12);
  const [attorneyCost, setAttorneyCost] = useState(350);

  const annualLegalCost = draftsPerMonth * 12 * attorneyCost;
  const annualToolCost = 49 * 12;
  const estimatedSavings = Math.max(0, Math.round(annualLegalCost * 0.65 - annualToolCost));

  return (
    <div className="card roi-box" style={{ marginTop: 28 }}>
      <div>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 20 }}>Estimate your first-review savings</h3>
          <span className="tag cleared">ROI Calculator</span>
        </div>
        <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>
          See how catching routine wording issues before outside counsel review affects annual spend.
        </p>

        <label htmlFor="drafts-range">
          Sensitive HR drafts per month: <strong>{draftsPerMonth}</strong>
        </label>
        <input
          id="drafts-range"
          type="range"
          min={2}
          max={60}
          value={draftsPerMonth}
          onChange={(e) => setDraftsPerMonth(Number(e.target.value))}
          style={{ padding: 0, background: "transparent", border: 0 }}
        />

        <label htmlFor="cost-range">
          Avg. outside counsel review per draft: <strong>${attorneyCost}</strong>
        </label>
        <input
          id="cost-range"
          type="range"
          min={150}
          max={750}
          step={25}
          value={attorneyCost}
          onChange={(e) => setAttorneyCost(Number(e.target.value))}
          style={{ padding: 0, background: "transparent", border: 0 }}
        />

        <div className="notice" style={{ marginTop: 14, marginBottom: 0 }}>
          Illustrative estimate only. HRlayers assists first-draft review and does not replace legal counsel on complex matters.
        </div>
      </div>

      <div className="roi-result">
        <div className="muted" style={{ fontSize: 13 }}>Baseline annual counsel spend</div>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
          ${annualLegalCost.toLocaleString()}<span className="muted" style={{ fontSize: 13, fontWeight: 500 }}> / year</span>
        </div>

        <div className="muted" style={{ fontSize: 13 }}>HRlayers Team (1 seat)</div>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>
          ${annualToolCost.toLocaleString()}<span className="muted" style={{ fontSize: 13, fontWeight: 500 }}> / year</span>
        </div>

        <div className="muted" style={{ fontSize: 13 }}>Estimated annual savings</div>
        <div style={{ fontSize: 34, fontWeight: 800, color: "var(--brand)", lineHeight: 1.1, marginBottom: 16 }}>
          ${estimatedSavings.toLocaleString()}
        </div>

        <Link className="btn" href="/login" style={{ width: "100%" }}>
          Start free trial (3 scans)
        </Link>
      </div>
    </div>
  );
}
