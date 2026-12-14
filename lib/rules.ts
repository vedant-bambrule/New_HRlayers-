// Stage 2: deterministic US employment-law checks.
// Each rule flags a pattern that commonly supports a discrimination, retaliation,
// leave, or contract claim. Flags are for human review, not legal conclusions.

export type Severity = "high" | "medium" | "low";

type Rule = {
  id: string;
  category: string;
  severity: Severity;
  pattern: RegExp;
  explanation: string;
  citation: string;
};

const RULES: Rule[] = [
  {
    id: "age_language",
    category: "Age discrimination",
    severity: "high",
    pattern: /\b(younger (employees|workers|talent|people|staff)|older (employees|workers|staff)|energetic|digital natives?|past (his|her|their) prime|overqualified|fresh blood)\b/,
    explanation: "Age-linked language can support an age discrimination claim for workers 40 and over. Replace with the specific, job-related facts.",
    citation: "Age Discrimination in Employment Act (ADEA), 29 U.S.C. § 623",
  },
  {
    id: "medical_reference",
    category: "Medical, disability, or pregnancy",
    severity: "high",
    pattern: /\b((receiving|undergoing|under) treatment|medical condition|chronic (illness|condition|pain|disease|fatigue)|illness|diagnos\w*|medication|surgery|disabilit\w*|mental health|therapy|pregnan\w*|maternity)\b/,
    explanation: "Referencing a medical condition, treatment, or pregnancy in a termination or PIP can support a disability or pregnancy discrimination claim. Remove it unless counsel has reviewed it.",
    citation: "ADA, 42 U.S.C. § 12112; Pregnancy Discrimination Act, 42 U.S.C. § 2000e(k)",
  },
  {
    id: "protected_leave",
    category: "Protected leave",
    severity: "high",
    pattern: /\b(FMLA|medical leave|on leave|family (and )?medical leave|parental leave|paternity leave|leave of absence)\b/,
    explanation: "Mentioning leave can suggest the decision was linked to protected leave. Confirm the employee's leave status and the timing with HR or counsel.",
    citation: "Family and Medical Leave Act, 29 U.S.C. § 2615; state leave laws",
  },
  {
    id: "retaliation_timing",
    category: "Retaliation risk",
    severity: "high",
    pattern: /\b(after|since|because of|in response to|following)\s+(your|the)\s+(complaint|report|grievance|claim|charge|lawsuit|request for (leave|accommodation)|whistleblow\w*)\b/,
    explanation: "Linking the decision to a complaint or request, even by timing, is a common basis for retaliation claims. State the performance facts instead.",
    citation: "Title VII, 42 U.S.C. § 2000e-3(a); ADA, 42 U.S.C. § 12203",
  },
  {
    id: "protected_activity",
    category: "Retaliation risk",
    severity: "high",
    pattern: /\b(you (raised|complained|reported|filed|spoke up|objected))\b/,
    explanation: "Referring to the employee raising concerns or complaints can be read as a retaliatory motive. Remove it.",
    citation: "Title VII, 42 U.S.C. § 2000e-3(a); OSHA § 11(c)",
  },
  {
    id: "protected_class_origin",
    category: "National origin, religion, or citizenship",
    severity: "high",
    pattern: /\b(national origin|accent|nationality|citizenship|visa status|religio(n|us|ous)|church|prayer|ethnic(ity)?|skin colou?r)\b/,
    explanation: "References to national origin, accent, religion, or citizenship in a personnel decision create serious discrimination risk.",
    citation: "Title VII, 42 U.S.C. § 2000e-2; IRCA, 8 U.S.C. § 1324b",
  },
  {
    id: "stereotype_language",
    category: "Biased or stereotyped language",
    severity: "medium",
    pattern: /\b(emotional|hysterical|bossy|too old|too young|girls|ladies|boys|motherhood|family plans)\b/,
    explanation: "Gendered or stereotyped words can be used as evidence of bias. Describe the specific behavior instead.",
    citation: "Title VII, 42 U.S.C. § 2000e-2(a)",
  },
  {
    id: "insult_language",
    category: "Personal attack language",
    severity: "medium",
    pattern: /\b(idiot|stupid|lazy|useless|incompetent|worthless|pathetic|moron)\b/,
    explanation: "Personal insults weaken a documented, performance-based decision and can be used to argue the stated reason is pretext.",
    citation: "Pretext analysis: McDonnell Douglas Corp. v. Green, 411 U.S. 792 (1973)",
  },
  {
    id: "implied_contract",
    category: "Implied contract or promise",
    severity: "medium",
    pattern: /\b(assured|guarantee[sd]?|promised|always have a (secure|job)|secure future|job security|permanent (position|job)|will never be (let go|terminated)|as long as you (keep|continue))\b/,
    explanation: "Promises of security or statements that imply a contract can support implied-contract claims, which vary by state. Remove promises that the company did not intend to keep.",
    citation: "State implied-contract and promissory estoppel doctrines (vary by state)",
  },
  {
    id: "vague_performance",
    category: "Vague performance reason",
    severity: "medium",
    pattern: /\b(poor performance|performance issues?|bad attitude|negative attitude|not a (good )?fit|lacks? (initiative|commitment)|not a team player|underperform\w*|unprofessional)\b/,
    explanation: "Vague labels need specific, dated, measurable examples. Name the goal, the date, the expected standard, and what happened.",
    citation: "Documentation standard for defensible performance decisions",
  },
];

export type RuleHit = {
  rule_id: string;
  category: string;
  severity: Severity;
  quote: string;
  start: number;
  end: number;
  explanation: string;
  citation: string;
  rewrite: null;
};

const DATE_RE =
  /\b(19|20)\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}\b/i;

export function runRules(body: string, docType: string): RuleHit[] {
  const hits: RuleHit[] = [];
  const seen = new Set<string>();

  for (const rule of RULES) {
    const re = new RegExp(rule.pattern.source, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(body)) !== null) {
      const key = `${rule.id}:${m.index}`;
      if (seen.has(key)) continue;
      seen.add(key);
      hits.push({
        rule_id: rule.id,
        category: rule.category,
        severity: rule.severity,
        quote: m[0],
        start: m.index,
        end: m.index + m[0].length,
        explanation: rule.explanation,
        citation: rule.citation,
        rewrite: null,
      });
    }
  }

  // Document-level checks for termination letters
  if (docType === "termination" && body.trim()) {
    const idx = body.search(/[.!?\n]/);
    const end = idx < 0 ? Math.min(body.length, 160) : idx + 1;
    const anchor = body.slice(0, end);
    const add = (id: string, category: string, severity: Severity, explanation: string, citation: string) =>
      hits.push({ rule_id: id, category, severity, quote: anchor, start: 0, end, explanation, citation, rewrite: null });

    if (!DATE_RE.test(body)) {
      add("missing_dates", "Missing dates", "medium",
        "No dates found. Termination documents should state the specific incident dates and the decision date.",
        "Documented timeline supports defensibility");
    }
    if (!/paycheck|final (pay|wages)|last (pay|wages)/i.test(body)) {
      add("missing_final_pay", "Final pay not addressed", "medium",
        "The document does not mention final pay. Final-pay timing rules vary by state, and some require payment on the last day.",
        "State final-pay statutes (vary by state)");
    }
    if (!/COBRA|benefit|insurance|health (coverage|plan)/i.test(body)) {
      add("missing_benefits", "Benefits not addressed", "medium",
        "The document does not mention benefits or continuation coverage. Confirm required notices with HR or counsel.",
        "COBRA, 29 U.S.C. § 1161 (for qualifying employers)");
    }
  }

  return hits;
}
