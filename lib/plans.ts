import { admin } from "./supabase/admin";

export const FREE_TRIAL_REVIEWS = 3;
export const STARTER_REVIEWS_PER_SEAT = 30;

export type QuotaStatus = {
  ok: boolean;
  plan: string;
  seats: number;
  used: number;
  limit: number | null;
  remaining: number | null;
  message?: string;
};

// Every review run writes an audit_log row with action "review_run".
// We count those rows to enforce plan limits.
export async function getQuotaStatus(userId: string): Promise<QuotaStatus> {
  const db = admin();
  const { data: profile } = await db
    .from("profiles")
    .select("plan, seats")
    .eq("id", userId)
    .single();

  const plan = profile?.plan ?? "free";
  const seats = Math.max(1, profile?.seats ?? 1);
  if (plan === "team" || plan === "enterprise") {
    return { ok: true, plan, seats, used: 0, limit: null, remaining: null };
  }

  const query = db
    .from("audit_log")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("action", "review_run");

  if (plan === "free") {
    const { count } = await query;
    const used = count ?? 0;
    const ok = used < FREE_TRIAL_REVIEWS;
    return {
      ok,
      plan,
      seats,
      used,
      limit: FREE_TRIAL_REVIEWS,
      remaining: Math.max(0, FREE_TRIAL_REVIEWS - used),
      message: ok ? undefined : `Your free trial includes ${FREE_TRIAL_REVIEWS} reviews. Choose a plan to continue.`,
    };
  }

  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const { count } = await query.gte("created_at", start.toISOString());
  const used = count ?? 0;
  const limit = STARTER_REVIEWS_PER_SEAT * seats;
  const ok = used < limit;
  return {
    ok,
    plan,
    seats,
    used,
    limit,
    remaining: Math.max(0, limit - used),
    message: ok ? undefined : `You have used this month's ${limit} reviews. Upgrade to Team for unlimited reviews.`,
  };
}

export async function checkQuota(userId: string): Promise<{ ok: boolean; message?: string }> {
  const { ok, message } = await getQuotaStatus(userId);
  return { ok, message };
}
