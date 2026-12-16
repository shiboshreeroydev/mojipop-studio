# MojiPop Studio

A professional Next.js store + generator for **original iOS-style squircle icons**
and **cute 3D-style characters** — inspired by the glossy iOS aesthetic, with
100% original artwork (no Apple Memoji, Apple logo, or brand app logos).

## Features

- **Hero** with a 66-icon squircle wall, floating characters and stats
- **Icon Library & Generator** — 74 original SVG icons in 7 categories
  (Social, Media, Productivity, Finance, Health, Travel, Fun) with search,
  category filter, 4 themes (iOS Glass / Candy Pop / Neon Night / Mono),
  7 palettes, corner-radius slider, gloss toggle, "My Pack" selection tray and
  a live phone home-screen mockup. Single-icon PNG (512px) + SVG downloads.
- **Character Creator** — 6 skin tones, 8 hair styles, 10 hair colors,
  5 expressions, 4 mouths, 5 accessories, outfit colors, 8 backgrounds,
  laptop toggle, 8 presets, randomize, name your character.
  Downloads: 1024px PNG + SVG.
- **Video Maker** — canvas animation studio (Bounce / Float / Spin-pop,
  headline text, character + icon picker, backgrounds, 3/5/8s) that records a
  real **WebM video** via `canvas.captureStream` + `MediaRecorder`.
- **Pricing + checkout + downloads** — Starter ৳499 / Creator ৳999 /
  Studio ৳1,999 (≈ $4.99 / $9.99 / $19.99). Checkout via **SSLCommerz** or
  **aamarPay** (bKash, Nagad, Bangladeshi cards/banking) or **Stripe**
  (international cards), handled by Netlify Functions in `netlify/functions/`.
  After server-side payment verification you get an order id + license key and
  downloads unlock: full icon pack ZIP (74 SVG + 74 PNG) and character pack
  ZIP, watermark-free. Free single downloads carry a small "MojiPop" watermark.

## Payments (SSLCommerz + aamarPay + Stripe)

How it works:

1. Buyer picks a pack + gateway in the checkout modal.
2. `POST /.netlify/functions/create-payment` looks up the price **server-side**
   (client amounts are ignored), creates a gateway session
   (SSLCommerz session API / aamarPay initiate / Stripe Checkout Session)
   and returns the gateway payment URL; the browser redirects there.
3. The gateway posts back to `payment-success` / `payment-fail` /
   `payment-cancel`. Success is **never trusted from the callback alone** —
   the function re-verifies with the gateway (SSLCommerz Order Validation API,
   aamarPay Search Transaction API `status_code=2`, or Stripe session
   `payment_status=paid`) and checks amount/currency/transaction id.
4. On verified payment the buyer is redirected home with a signed
   (HMAC-SHA256) unlock token; the site calls `verify-unlock`, saves the
   order + license key and unlocks the ZIP downloads.
5. `payment-ipn` validates SSLCommerz IPN server-to-server;
   `stripe-webhook` verifies Stripe signatures and handles
   `checkout.session.completed`.

### Sandbox test flow (default)

With `PAYMENT_MODE=sandbox` (or unset) the functions use each gateway's
published sandbox credentials automatically — no env vars needed to test:
choose a pack, enter name/email/BD mobile, pick SSLCommerz or aamarPay, and
complete the payment on the gateway's sandbox page with its test
bKash/card options. Stripe needs your own test secret key
(`sk_test_...`) in `STRIPE_SECRET_KEY`; without it the Stripe option
returns a clear "not configured" error instead of faking success.

Local logic tests (mocked gateway responses + real sandbox attempts):

```bash
node scripts/test-payments.mjs
```

### Go live (real money)

1. **SSLCommerz:** sign up as a merchant at <https://signup.sslcommerz.com>
   (trade license / business documents, bank account for settlement).
   After approval you receive a live `store_id` + `store_passwd`.
2. **aamarPay:** contact aamarPay support (support@aamarpay.com) for merchant
   onboarding (business documents + bank details). You receive a live
   `store_id` + `signature_key`.
3. **Stripe:** your live account **Qodora Software Solution Service Ltd**
   already exists — no new account or US LLC step needed. Copy the Secret key
   yourself from Stripe Dashboard → Developers → API keys into Netlify env
   `STRIPE_SECRET_KEY` (never share it in chat). Then Developers → Webhooks →
   add endpoint
   `https://mojipop-studio.netlify.app/.netlify/functions/stripe-webhook`
   (event `checkout.session.completed`) and put its signing secret in
   `STRIPE_WEBHOOK_SECRET`. No pre-created Stripe products/prices are needed —
   checkout uses inline `price_data` from the server-side price map.
4. In Netlify (Site configuration → Environment variables) set
   `PAYMENT_MODE=live`, `SITE_URL`, a long random `UNLOCK_SECRET`
   (`openssl rand -hex 32`), and the gateway credentials from `.env.example`.
5. Redeploy. Live mode **fails closed**: if any credential is missing the
   function returns an error instead of silently using sandbox.

Security notes: secret keys live only in Netlify env vars (never in the
static site or git); amounts are fixed server-side; unlock tokens are
HMAC-signed and expire after 1 year; card details are entered only on the
gateways' own hosted pages.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000 (UI only; payment functions need Netlify)
npx netlify dev    # UI + functions together (optional, needs Netlify CLI)
```

## Build (static export)

```bash
npm run build      # outputs static site to out/
```

## Deploy to Netlify

**Git deploy (recommended — required for payment functions):** connect the
repo — `netlify.toml` sets `command = "npm run build"`, `publish = "out"`
and `functions = "netlify/functions"`. Netlify CLI `netlify deploy --prod`
also works.

**Manual zip deploy:** dragging `out/` (or `mojipop-netlify-deploy.zip`) to
Netlify Drop publishes the static site only — **payment functions will not
be included**, so checkout will fall back to the demo form. Use Git/CLI
deploy for real payments.

## Honest limits

- Sandbox payments are verified in code tests; **live payments need your own
  merchant credentials** (steps above) — nothing charges real money until
  `PAYMENT_MODE=live` with real keys.
- Unlock state is per-browser (signed token in localStorage, no accounts/DB).
- Video export is WebM and works best in Chrome/Edge; Safari support for
  `MediaRecorder` on canvas streams is limited (the site shows a clear message).
- All artwork is original and generated as SVG in the browser.

## Stack

Next.js (static export) · React · JSZip · Netlify Functions (SSLCommerz /
aamarPay / Stripe) · hand-written CSS · Canvas API for PNG + video rendering.
