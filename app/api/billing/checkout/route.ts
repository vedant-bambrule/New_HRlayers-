import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { paypalPlanId, paypalRequest } from "@/lib/paypal";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let input: { plan?: string; seats?: number };
  try {
    input = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (input.plan !== "starter" && input.plan !== "team") {
    return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  }
  const planId = paypalPlanId(input.plan);
  if (!planId) return NextResponse.json({ error: "PayPal plan IDs are not configured" }, { status: 503 });

  const quantity = Math.min(500, Math.max(1, Math.floor(Number(input.seats) || 1)));
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;

  try {
    const subscription = await paypalRequest("/v1/billing/subscriptions", {
      method: "POST",
      body: JSON.stringify({
        plan_id: planId,
        quantity: String(quantity),
        custom_id: user.id,
        application_context: {
          brand_name: "HRlayers",
          user_action: "SUBSCRIBE_NOW",
          return_url: `${origin}/app/settings?payment=success`,
          cancel_url: `${origin}/app/settings?payment=cancelled`,
        },
      }),
    }) as { links?: { rel?: string; href?: string }[] };
    const approvalUrl = subscription.links?.find((link) => link.rel === "approve")?.href;
    if (!approvalUrl) throw new Error("PayPal did not return a subscription approval link");
    return NextResponse.json({ url: approvalUrl });
  } catch (error) {
    console.error("PayPal subscription creation failed", error);
    return NextResponse.json({ error: "Could not start PayPal checkout. Check PayPal configuration and try again." }, { status: 502 });
  }

}
