import assert from "node:assert/strict";
import { test } from "node:test";
import { aiReview } from "../lib/ai";
import { paypalPlanFromId, paypalPlanId, paypalRequest, verifyPaypalWebhook } from "../lib/paypal";

async function withEnv<T>(values: Record<string, string>, run: () => Promise<T>): Promise<T> {
  const previous = new Map<string, string | undefined>();
  for (const [key, value] of Object.entries(values)) {
    previous.set(key, process.env[key]);
    process.env[key] = value;
  }
  try {
    return await run();
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("OpenRouter request uses the configured model and filters malformed findings", async () => {
  await withEnv({ OPENROUTER_API_KEY: "test-key", OPENROUTER_MODEL: "test/model:free" }, async () => {
    const originalFetch = globalThis.fetch;
    let requestBody = "";
    let authorization = "";
    globalThis.fetch = async (_input, init) => {
      requestBody = String(init?.body);
      authorization = new Headers(init?.headers).get("Authorization") || "";
      return new Response(JSON.stringify({
        choices: [{ message: { content: JSON.stringify({ findings: [
          { severity: "high", category: "Retaliation", quote: "after your complaint", explanation: "Timing reference", rewrite: "based on documented performance" },
          { severity: "critical", quote: "invalid severity" },
          { severity: "low", quote: "" },
        ] }) } }],
      }), { status: 200 });
    };
    try {
      const findings = await aiReview("after your complaint", "termination");
      assert.equal(authorization, "Bearer test-key");
      assert.equal(JSON.parse(requestBody).model, "test/model:free");
      assert.equal(findings.length, 1);
      assert.equal(findings[0].quote, "after your complaint");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test("OpenRouter sets zero-data-retention flag only when OPENROUTER_ZDR=true", async () => {
  await withEnv({ OPENROUTER_API_KEY: "test-key", OPENROUTER_MODEL: "test/model:free", OPENROUTER_ZDR: "true" }, async () => {
    const originalFetch = globalThis.fetch;
    let requestBody = "";
    globalThis.fetch = async (_input, init) => {
      requestBody = String(init?.body);
      return new Response(JSON.stringify({ choices: [{ message: { content: "{\"findings\":[]}" } }] }), { status: 200 });
    };
    try {
      await aiReview("Clean document", "other");
      assert.deepEqual(JSON.parse(requestBody).provider, { data_collection: "deny" });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test("OpenRouter rejects malformed model output", async () => {
  await withEnv({ OPENROUTER_API_KEY: "test-key", OPENROUTER_MODEL: "test/model:free" }, async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: "not JSON" } }] }), { status: 200 });
    try {
      await assert.rejects(aiReview("sample", "other"), /no JSON findings object/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test("PayPal uses sandbox OAuth and forwards an authenticated API request", async () => {
  await withEnv({
    PAYPAL_MODE: "sandbox",
    PAYPAL_CLIENT_ID: "test-client",
    PAYPAL_CLIENT_SECRET: "test-secret",
  }, async () => {
    const originalFetch = globalThis.fetch;
    const calls: { url: string; headers: Headers }[] = [];
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      calls.push({ url, headers: new Headers(init?.headers) });
      if (url.endsWith("/v1/oauth2/token")) {
        return new Response(JSON.stringify({ access_token: "test-access-token" }), { status: 200 });
      }
      return new Response(JSON.stringify({ id: "I-SUBSCRIPTION" }), { status: 200 });
    };
    try {
      const result = await paypalRequest("/v1/billing/subscriptions", { method: "POST", body: "{}" });
      assert.equal(result.id, "I-SUBSCRIPTION");
      assert.match(calls[0].url, /^https:\/\/api-m\.sandbox\.paypal\.com/);
      assert.match(calls[0].headers.get("Authorization") || "", /^Basic /);
      assert.equal(calls[1].headers.get("Authorization"), "Bearer test-access-token");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test("PayPal plan IDs map only to configured plans", async () => {
  await withEnv({ PAYPAL_PLAN_STARTER: "P-STARTER", PAYPAL_PLAN_TEAM: "P-TEAM" }, async () => {
    assert.equal(paypalPlanId("starter"), "P-STARTER");
    assert.equal(paypalPlanFromId("P-TEAM"), "team");
    assert.equal(paypalPlanFromId("P-UNKNOWN"), null);
  });
});

test("PayPal webhook verification forwards signature headers and event", async () => {
  await withEnv({ PAYPAL_MODE: "sandbox", PAYPAL_CLIENT_ID: "test-client", PAYPAL_CLIENT_SECRET: "test-secret" }, async () => {
    const originalFetch = globalThis.fetch;
    const calls: { url: string; body: string }[] = [];
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      calls.push({ url, body: String(init?.body) });
      if (url.endsWith("/v1/oauth2/token")) {
        return new Response(JSON.stringify({ access_token: "test-access-token" }), { status: 200 });
      }
      return new Response(JSON.stringify({ verification_status: "SUCCESS" }), { status: 200 });
    };
    try {
      const headers = new Headers({
        "paypal-auth-algo": "SHA256withRSA",
        "paypal-cert-url": "https://example.test/cert",
        "paypal-transmission-id": "transmission-id",
        "paypal-transmission-sig": "signature",
        "paypal-transmission-time": "2026-12-13T00:00:00Z",
      });
      const event = { event_type: "BILLING.SUBSCRIPTION.ACTIVATED" };
      assert.equal(await verifyPaypalWebhook("webhook-id", headers, event), true);
      const verificationCall = calls[1];
      assert.match(verificationCall.url, /verify-webhook-signature$/);
      assert.deepEqual(JSON.parse(verificationCall.body), {
        auth_algo: "SHA256withRSA",
        cert_url: "https://example.test/cert",
        transmission_id: "transmission-id",
        transmission_sig: "signature",
        transmission_time: "2026-12-13T00:00:00Z",
        webhook_id: "webhook-id",
        webhook_event: event,
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
