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
    <>
      <h1>Settings and billing</h1>
      <BillingBox
        plan={p?.plan ?? "free"}
        seats={p?.seats ?? 1}
        hasKey={!!p?.api_key_hash}
        hasSubscription={!!p?.paypal_subscription_id}
        used={quota.used}
        limit={quota.limit}
        paymentStatus={searchParams?.payment ?? null}
      />
    </>
  );
}
