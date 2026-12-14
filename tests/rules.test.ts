import assert from "node:assert/strict";
import { test } from "node:test";
import { runRules } from "../lib/rules";
import { scoreOf } from "../lib/review";

test("runRules flags age discrimination, retaliation, and missing termination elements", () => {
  const hits = runRules(
    "We are letting you go after your complaint to bring in younger employees.",
    "termination"
  );
  const ids = hits.map((h) => h.rule_id);
  assert.ok(ids.includes("age_language"));
  assert.ok(ids.includes("retaliation_timing"));
  assert.ok(ids.includes("missing_dates"));
  assert.ok(ids.includes("missing_final_pay"));
  assert.ok(ids.includes("missing_benefits"));
});

test("runRules avoids false positives on chronic tardiness and aggressive goals", () => {
  const hits = runRules(
    "Hi guys, this PIP addresses chronic tardiness against our aggressive Q4 targets.",
    "pip"
  );
  assert.equal(hits.length, 0);
});

test("scoreOf deducts weights by severity and floors at zero", () => {
  assert.equal(scoreOf([]), 100);
  assert.equal(scoreOf([{ severity: "high" }, { severity: "medium" }, { severity: "low" }]), 75);
  assert.equal(scoreOf(Array.from({ length: 10 }, () => ({ severity: "high" as const }))), 0);
});

