# HRlayers

Legal risk review for HR documents. Paste a termination letter, PIP, or investigation report. HRlayers runs
an AI wording review, then US employment-law rule checks, shows color-coded flags with safer rewrites, and
requires a named human to sign off before a memo is marked cleared.

> HRlayers is a review aid. It is not legal advice and does not replace a licensed employment attorney.

## What's in the box

| Path | What it does |
|---|---|
| `app/` | Next.js App Router: landing page with pricing, login, memo dashboard, memo editor, settings and billing |
| `app/api/memos` | Create, read, edit, delete memos |
| `app/api/memos/[id]/review` | Runs the two-stage review (AI, then US law rules) and scores the memo |
| `app/api/findings/[id]` | Accept a rewrite, ignore a flag (must-fix needs a reason), or reopen it |
| `app/api/memos/[id]/signoff` | Human sign-off. Blocked while must-fix flags are open |
| `app/api/review/quick` | Stateless review for the Gmail extension (API key auth) |
| `app/api/billing/*` | PayPal subscription checkout, account management link, and verified webhook |
| `lib/rules.ts` | US law rule library (ADEA, ADA, PDA, FMLA, Title VII, retaliation, implied contract, COBRA, final pay) |
| `lib/ai.ts` | OpenRouter review prompt. Quotes must match the text exactly or they are dropped |
| `lib/review.ts` | Merges AI and rule findings, removes overlaps, scores the memo |
| `supabase/schema.sql` | Tables, auth trigger, and Row Level Security |
| `extension/` | Chrome extension (Manifest V3) that adds a "Scan for Landmines" button to Gmail compose |

## Pricing built in

| Plan | Price | Limit |
|---|---|---|
| Free trial | $0 | 3 reviews total |
| Starter | $19 per seat per month | 30 reviews per seat per month |
| Team | $49 per seat per month | Unlimited reviews |
| Enterprise | Custom | Set `profiles.plan = 'enterprise'` manually in Supabase after a deal is signed |

---

## Setup: step by step (copy and paste)

### Step 1. Install

Requires Node.js 22 or newer.

```bash
cd hrlayers
npm install
cp .env.example .env.local
```

### Step 2. Supabase (auth and database)

1. Go to https://supabase.com, create a project, and wait for it to finish.
2. Open **Project Settings > API**. Copy the **Project URL**, the **anon public** key, and the **service_role** key.
3. Open **SQL Editor > New query**. Paste the whole contents of `supabase/schema.sql` and click **Run**.
4. Open **Authentication > URL Configuration**:
   - Site URL: `http://localhost:3000` (change to your Vercel URL when you deploy)
   - Redirect URLs: add `http://localhost:3000/auth/callback` and `https://YOUR-VERCEL-DOMAIN/auth/callback`

### Step 3. OpenRouter (the AI review)

1. Go to https://openrouter.ai, create an account, and add a key under **Keys**.
2. Open the models list and choose a model currently marked **free**. Copy its exact model ID; availability and free request limits can change.
3. Use a model that supports chat completions and can return JSON. Free models can be rate-limited or temporarily unavailable.

### Step 4. PayPal (subscriptions)

1. Go to https://developer.paypal.com/dashboard and use **Sandbox** while building.
2. Create a Sandbox REST app. Copy its **Client ID** and **Secret**.
3. Create a product and two monthly subscription plans, priced per seat:
  - `HRlayers Starter`: `$19.00 USD` per seat per month.
  - `HRlayers Team`: `$49.00 USD` per seat per month.
  Copy each plan ID. Ensure the plans support quantity so the selected seat count can be applied.
4. Create a webhook for your app with these events: `BILLING.SUBSCRIPTION.ACTIVATED`, `BILLING.SUBSCRIPTION.UPDATED`, `BILLING.SUBSCRIPTION.CANCELLED`, `BILLING.SUBSCRIPTION.SUSPENDED`, and `BILLING.SUBSCRIPTION.EXPIRED`.
5. For local webhook testing, expose port 3000 with a trusted HTTPS tunnel such as ngrok, then set the webhook URL to `https://YOUR-TUNNEL/api/billing/webhook`. Copy the webhook ID from PayPal. Use a separate webhook ID for live mode.

```bash
ngrok http 3000
```

### Step 5. Fill in `.env.local`

Open `.env.local` and paste your values after each `=`. The completed file should look like this, with your own values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

OPENROUTER_API_KEY=...
OPENROUTER_MODEL=provider/model:free

PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_WEBHOOK_ID=...
PAYPAL_PLAN_STARTER=P-...
PAYPAL_PLAN_TEAM=P-...

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Never commit `.env.local`. The `.gitignore` already excludes it.

### Step 6. Run it locally

```bash
npm run dev
```

Open http://localhost:3000.

1. Click **Sign in**, enter your email, and open the magic link.
2. Click **New memo**, paste a termination letter, and create it.
3. Click **Run review**. Accept rewrites, ignore flags with a reason, then sign off.
4. In **Settings and billing**, choose a plan and finish checkout using a PayPal Sandbox personal account. Keep the tunnel running and confirm the webhook upgrades the profile plan.

### Step 7. Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel
```

Answer the prompts, then add each variable to production. Run these one at a time and paste the value when asked:

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add OPENROUTER_API_KEY production
vercel env add OPENROUTER_MODEL production
vercel env add PAYPAL_MODE production
vercel env add PAYPAL_CLIENT_ID production
vercel env add PAYPAL_CLIENT_SECRET production
vercel env add PAYPAL_WEBHOOK_ID production
vercel env add PAYPAL_PLAN_STARTER production
vercel env add PAYPAL_PLAN_TEAM production
vercel env add NEXT_PUBLIC_APP_URL production
```

For `NEXT_PUBLIC_APP_URL`, enter `https://YOUR-VERCEL-DOMAIN`.

Then deploy to production:

```bash
vercel --prod
```

Finally, add the production webhook URL `https://YOUR-VERCEL-DOMAIN/api/billing/webhook` in the PayPal Live app, subscribe to the same subscription events from Step 4, set `PAYPAL_MODE=live`, and add the Live app credentials, plan IDs, and webhook ID to Vercel. Redeploy after updating environment variables. Add the production callback URL in Supabase (Step 2, item 4).

### Step 8. Load the Gmail extension

1. In `extension/background.js` and `extension/manifest.json`, replace `hrlayers.vercel.app` with your production domain if it differs.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select the `extension` folder.
3. In HRlayers, open **Settings and billing**, click **Generate key**, and copy it.
4. Open Gmail, start a compose window, click **Scan for Landmines**, and paste the key when prompted.

### Step 9. Test before you use it on real people

Run the automated checks from the project folder:

```bash
npm test
npm run typecheck
npm run build
```

Then run each account-backed check:

- [ ] A termination letter with "younger employees" is flagged HIGH, with a rewrite
- [ ] A letter that says "after your complaint" is flagged HIGH (retaliation)
- [ ] A letter with no dates shows the missing-dates flag
- [ ] Sign-off is blocked while a HIGH flag is open
- [ ] Ignoring a HIGH flag without a 10+ character reason is refused
- [ ] Editing the text after clearance returns the memo to Draft
- [ ] After 3 free reviews, the app asks for a plan
- [ ] PayPal Sandbox subscription approval upgrades the plan and seats after the verified webhook arrives
- [ ] Another user cannot open your memos (sign in with a second email and try the memo URL)

---

## Architecture notes

- **Two-stage review.** Stage 1 is Claude reading the wording. Stage 2 is the deterministic US rule library. Rule
  findings that overlap an AI finding are dropped, so each risky span appears once.
- **Quotes must match.** The model returns the exact text. Findings whose quote is not found verbatim are
  discarded, so highlights always point at real text.
- **Tiers.** HIGH severity is must-fix and blocks clearance. MEDIUM and LOW are should-fix.
- **Clearance rules.** A memo can be cleared only when a review ran on the current text, no must-fix flags are open,
  and a named reviewer confirms the not-legal-advice notice. Any text change resets clearance.
- **Audit trail.** Every review, accept, ignore, reopen, and sign-off is written to `audit_log` with the reviewer,
  finding, and reason.
- **Security.** Row Level Security on every table. Plan, PayPal, and API-key fields can only be written by the
  server. API keys are stored as SHA-256 hashes and shown once.

## Known limits (v1)

- One account = one workspace. Team invites and per-user roles are the next build.
- Rule library covers US federal law. State rules are flagged for counsel, not decided.
- Document text is sent to OpenRouter and routed to the selected model provider. Review OpenRouter and that provider's data-retention terms before handling real employee records. Do not send sensitive employee documents through free models unless your organization's privacy and legal requirements allow it.
- Enterprise is handled by hand (set the plan in Supabase).
