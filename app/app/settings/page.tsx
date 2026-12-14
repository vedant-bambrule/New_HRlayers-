import { currentUser } from "@/lib/session";
import { admin } from "@/lib/supabase/admin";
import { getQuotaStatus } from "@/lib/plans";
import BillingBox from "./BillingBox";
export const dynamic = "force-dynamic";

export default async function Settings({ searchParams }: { searchParams?: { payment?: string } }) {
  const { user } = await currentUser();
  const [{ data: p }, quota] = await Promise.all([
    admin()
      .from("profiles")
      .select("plan,seats,api_key_hash,paypal_subscription_id")
      .eq("id", user!.id)
      .single(),
    getQuotaStatus(user!.id),
  ]);
  return (
    <div style={{ maxWidth: 900, margin: "12px auto 0" }}>
      <div className="scanner-head">
        <h1>Settings &amp; billing</h1>
        <p>Manage your subscription plan, review quota, and Gmail extension API key.</p>
      </div>
      <BillingBox
        plan={p?.plan ?? "free"}
        seats={p?.seats ?? 1}
        hasKey={!!p?.api_key_hash}
        hasSubscription={!!p?.paypal_subscription_id}
        used={quota.used}
        limit={quota.limit}
        paymentStatus={searchParams?.payment ?? null}
      />
    </div>
  );
}
