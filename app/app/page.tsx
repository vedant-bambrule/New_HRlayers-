import Link from "next/link";
import { currentUser } from "@/lib/session";
import { getQuotaStatus } from "@/lib/plans";
import NewMemo from "./NewMemo";
export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = {
  draft: "Draft",
  reviewed: "Needs sign-off",
  cleared: "Cleared",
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

  return (
    <div className="row" style={{ alignItems: "flex-start" }}>
      <div style={{ flex: "2 1 520px" }}>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
          <h1 style={{ margin: 0 }}>Your memos</h1>
          {quota && (
            <span className="tag">
              {quota.limit === null
                ? `Plan: ${quota.plan} (unlimited reviews)`
                : `${quota.remaining} of ${quota.limit} ${quota.plan === "free" ? "trial" : "monthly"} reviews left`}
            </span>
          )}
        </div>
        {!memos?.length ? (
          <p className="muted">No memos yet. Create one to run your first review.</p>
        ) : (
          <table className="card" style={{ padding: 0 }}>
            <thead>
              <tr><th>Title</th><th>Status</th><th>Score</th><th>Updated</th></tr>
            </thead>
            <tbody>
              {memos.map((m) => (
                <tr key={m.id}>
                  <td><Link href={`/app/memos/${m.id}`}>{m.title}</Link></td>
                  <td>{STATUS[m.status] ?? m.status}</td>
                  <td>{m.score ?? "-"}</td>
                  <td className="muted">{new Date(m.updated_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ flex: "1 1 360px" }}>
        <NewMemo />
      </div>
    </div>
  );
}
