const PAYPAL_BASE_URLS = {
  sandbox: "https://api-m.sandbox.paypal.com",
  live: "https://api-m.paypal.com",
} as const;

type PayPalPlan = "starter" | "team";

function paypalBaseUrl() {
  const mode = process.env.PAYPAL_MODE || "sandbox";
  if (mode !== "sandbox" && mode !== "live") {
    throw new Error("PAYPAL_MODE must be sandbox or live");
  }
  return PAYPAL_BASE_URLS[mode];
}

export function paypalPlanId(plan: PayPalPlan): string | null {
  const value = plan === "starter" ? process.env.PAYPAL_PLAN_STARTER : process.env.PAYPAL_PLAN_TEAM;
  return value || null;
}

export function paypalPlanFromId(planId: string): PayPalPlan | null {
  if (planId === process.env.PAYPAL_PLAN_STARTER) return "starter";
  if (planId === process.env.PAYPAL_PLAN_TEAM) return "team";
  return null;
}

export async function verifyPaypalWebhook(webhookId: string, headers: Headers, event: unknown) {
  const signature = {
    auth_algo: headers.get("paypal-auth-algo"),
    cert_url: headers.get("paypal-cert-url"),
    transmission_id: headers.get("paypal-transmission-id"),
    transmission_sig: headers.get("paypal-transmission-sig"),
    transmission_time: headers.get("paypal-transmission-time"),
  };
  if (Object.values(signature).some((value) => !value)) return false;

  const result = await paypalRequest("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: JSON.stringify({ ...signature, webhook_id: webhookId, webhook_event: event }),
  });
  return result.verification_status === "SUCCESS";
}

export async function paypalRequest(path: string, init: RequestInit = {}) {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("PayPal client credentials are not configured");

  const tokenResponse = await fetch(`${paypalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const tokenData = await tokenResponse.json().catch(() => null) as { access_token?: string } | null;
  if (!tokenResponse.ok || !tokenData?.access_token) {
    throw new Error(`PayPal authentication failed (${tokenResponse.status})`);
  }

  const response = await fetch(`${paypalBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  const data = await response.json().catch(() => null) as Record<string, unknown> | null;
  if (!response.ok) {
    throw new Error(`PayPal request failed (${response.status}): ${data?.message || data?.name || "unknown error"}`);
  }
  return data ?? {};
}
