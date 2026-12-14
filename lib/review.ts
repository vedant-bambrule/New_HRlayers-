import { aiReview } from "./ai";
import { runRules, type Severity } from "./rules";

export type NewFinding = {
  source: "ai" | "rule";
  rule_id: string | null;
  severity: Severity;
  tier: "must_fix" | "should_fix";
  category: string;
  quote: string;
  start_idx: number;
  end_idx: number;
  explanation: string;
  citation: string | null;
  rewrite: string | null;
};

const WEIGHT: Record<Severity, number> = { high: 15, medium: 7, low: 3 };

function normSeverity(s: string): Severity {
  return s === "high" || s === "medium" || s === "low" ? s : "low";
}

// High severity blocks clearance (must-fix). Medium and low are should-fix.
export function tierFor(sev: Severity): "must_fix" | "should_fix" {
  return sev === "high" ? "must_fix" : "should_fix";
}

export function scoreOf(findings: { severity: Severity }[]): number {
  const penalty = findings.reduce((sum, f) => sum + WEIGHT[f.severity], 0);
  return Math.max(0, 100 - penalty);
}

export async function reviewDocument(
  body: string,
  docType: string
): Promise<{ findings: NewFinding[]; score: number }> {
  const findings: NewFinding[] = [];

  // Stage 1: AI review of the wording
  const ai = await aiReview(body, docType);
  for (const f of ai) {
    let start = body.indexOf(f.quote);
    while (start >= 0 && findings.some((x) => start < x.end_idx && start + f.quote.length > x.start_idx)) {
      start = body.indexOf(f.quote, start + 1);
    }
    if (start < 0) continue; // model quote not found verbatim: drop it
    const severity = normSeverity(f.severity);
    findings.push({
      source: "ai",
      rule_id: null,
      severity,
      tier: tierFor(severity),
      category: f.category || "Wording risk",
      quote: f.quote,
      start_idx: start,
      end_idx: start + f.quote.length,
      explanation: f.explanation || "",
      citation: null,
      rewrite: f.rewrite || null,
    });
  }

  // Stage 2: US law rule library, skipping spans the AI already flagged
  for (const r of runRules(body, docType)) {
    const overlaps = findings.some((f) => r.start < f.end_idx && r.end > f.start_idx);
    if (overlaps) continue;
    findings.push({
      source: "rule",
      rule_id: r.rule_id,
      severity: r.severity,
      tier: tierFor(r.severity),
      category: r.category,
      quote: r.quote,
      start_idx: r.start,
      end_idx: r.end,
      explanation: r.explanation,
      citation: r.citation,
      rewrite: null,
    });
  }

  findings.sort((a, b) => a.start_idx - b.start_idx);
  return { findings, score: scoreOf(findings) };
}
