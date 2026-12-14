import Link from "next/link";
import { currentUser } from "@/lib/session";
import { getQuotaStatus } from "@/lib/plans";
import NewMemo from "./NewMemo";
export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "tag" },
  reviewed: { label: "Needs sign-off", cls: "tag medium" },
  cleared: { label: "Cleared", cls: "tag cleared" },
};

const DOC_LABELS: Record<string, string> = {
  termination: "Termination letter",
  pip: "PIP",
  investigation: "Investigation",
  review: "Perf review",
  other: "Other",
};

export default async function Dashboard() {
  const { sb, user } = await currentUser();
  const [{ data: memos }, quota] = await Promise.all([
    sb
      .from("memos")
      .select("id,title,doc_type,status,score,updated_at")
      .order("updated_at", { ascending: false }),
    user ? getQuotaStatus(user.id) : null,
  ]);

  const quotaSubtitle = quota
    ? quota.limit === null
      ? `Unlimited scans available on your ${quota.plan} plan.`
      : `${quota.remaining} of ${quota.limit} ${quota.plan === "free" ? "free" : "monthly"} scans left.`
    : "Paste an HR draft to scan for legal wording risks.";

  return (
    <div style={{ maxWidth: 840, margin: "12px auto 0" }}>
      <div className="scanner-head">
        <h1>AI Draft Scanner</h1>
        <p>{quotaSubtitle}</p>
      </div>

      <NewMemo />

      {memos && memos.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
            <h2 style={{ fontSize: 18, margin: 0 }}>Recent documents</h2>
            <span className="muted" style={{ fontSize: 13 }}>{memos.length} saved</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {memos.map((m) => {
                  const st = STATUS[m.status] ?? { label: m.status, cls: "tag" };
                  return (
                    <tr key={m.id}>
                      <td>
                        <Link href={`/app/memos/${m.id}`} style={{ fontWeight: 600, textDecoration: "none" }}>
                          {m.title}
                        </Link>
                      </td>
                      <td className="muted">{DOC_LABELS[m.doc_type] ?? m.doc_type}</td>
                      <td><span className={st.cls}>{st.label}</span></td>
                      <td>{m.score !== null ? <strong>{m.score}/100</strong> : <span className="muted">—</span>}</td>
                      <td className="muted">{new Date(m.updated_at).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
