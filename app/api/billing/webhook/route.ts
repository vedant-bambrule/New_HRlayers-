import { NextResponse } from "next/server";
import { paypalPlanFromId, verifyPaypalWebhook } from "@/lib/paypal";
import { admin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) return NextResponse.json({ error: "PayPal webhook is not configured" }, { status: 503 });

  const body = await req.text();
  let event: { event_type?: string; resource?: Record<string, unknown> };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }

  let verified: boolean;
  try {
    verified = await verifyPaypalWebhook(webhookId, req.headers, event);
  } catch (error) {
    console.error("PayPal webhook verification failed", error);
    return NextResponse.json({ error: "Could not verify PayPal webhook" }, { status: 502 });
  }
  if (!verified) {
    return NextResponse.json({ error: "Invalid PayPal signature" }, { status: 400 });
  }

  const subscriptionEvents = new Set([
    "BILLING.SUBSCRIPTION.ACTIVATED",
    "BILLING.SUBSCRIPTION.UPDATED",
    "BILLING.SUBSCRIPTION.CANCELLED",
    "BILLING.SUBSCRIPTION.SUSPENDED",
    "BILLING.SUBSCRIPTION.EXPIRED",
  ]);
  if (!event.event_type || !subscriptionEvents.has(event.event_type)) {
    return NextResponse.json({ received: true });
  }

  const resource = event.resource ?? {};
  const subscriptionId = typeof resource.id === "string" ? resource.id : null;
  const userId = typeof resource.custom_id === "string" ? resource.custom_id : null;
  const planId = typeof resource.plan_id === "string" ? resource.plan_id : "";
  if (!subscriptionId) return NextResponse.json({ error: "Missing subscription ID" }, { status: 400 });

  const plan = resource.status === "ACTIVE" ? paypalPlanFromId(planId) : null;
  const seats = Math.min(500, Math.max(1, Math.floor(Number(resource.quantity) || 1)));
  const db = admin();

  // Avoid letting a cancellation webhook from a superseded subscription downgrade an active newer one.
  if (!plan && userId) {
    const { data: existing } = await db
      .from("profiles")
      .select("paypal_subscription_id")
      .eq("id", userId)
      .maybeSingle();
    if (existing?.paypal_subscription_id && existing.paypal_subscription_id !== subscriptionId) {
      return NextResponse.json({ received: true });
    }
  }

  const update = {
    plan: plan ?? "free",
    seats: plan ? seats : 1,
    paypal_subscription_id: plan ? subscriptionId : null,
  };
  const query = db.from("profiles").update(update);
  const { error } = userId
    ? await query.eq("id", userId)
    : await query.eq("paypal_subscription_id", subscriptionId);
  if (error) {
    console.error("PayPal subscription update failed", error);
    return NextResponse.json({ error: "Could not update subscription" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
