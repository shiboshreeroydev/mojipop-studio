// Shared helpers for MojiPop payment Netlify Functions.
// Prices live ONLY here (server-side) — the client never sends an amount.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const PACKS = {
  starter: { id: 'starter', code: 'S', name: 'MojiPop Starter Pack', bdt: 499, usdCents: 499 },
  creator: { id: 'creator', code: 'C', name: 'MojiPop Creator Pack', bdt: 999, usdCents: 999 },
  studio: { id: 'studio', code: 'T', name: 'MojiPop Studio Pack', bdt: 1999, usdCents: 1999 },
};
const CODE_TO_PACK = Object.fromEntries(Object.values(PACKS).map((p) => [p.code, p]));

export const mode = () => (process.env.PAYMENT_MODE === 'live' ? 'live' : 'sandbox');
export const siteUrl = (event) =>
  (process.env.SITE_URL || process.env.URL || 'https://mojipop-studio.netlify.app').replace(/\/$/, '');

// Published sandbox credentials from the gateways' own docs. Used ONLY in
// sandbox mode. In live mode missing credentials fail closed (see below).
const SANDBOX = {
  sslcommerz: { storeId: 'testbox', storePasswd: 'qwerty' },
  aamarpay: { storeId: 'aamarpaytest', signatureKey: 'dbb74894e82415a2f7ff0ec3a97e4183' },
};

export function gatewayConfig(gateway) {
  const live = mode() === 'live';
  if (gateway === 'sslcommerz') {
    const storeId = process.env.SSLCOMMERZ_STORE_ID || (live ? '' : SANDBOX.sslcommerz.storeId);
    const storePasswd = process.env.SSLCOMMERZ_STORE_PASSWD || (live ? '' : SANDBOX.sslcommerz.storePasswd);
    if (!storeId || !storePasswd) return { error: 'SSLCommerz is not configured yet — add SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWD in Netlify env vars' };
    return { storeId, storePasswd, base: live ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com' };
  }
  if (gateway === 'aamarpay') {
    const storeId = process.env.AAMARPAY_STORE_ID || (live ? '' : SANDBOX.aamarpay.storeId);
    const signatureKey = process.env.AAMARPAY_SIGNATURE_KEY || (live ? '' : SANDBOX.aamarpay.signatureKey);
    if (!storeId || !signatureKey) return { error: 'aamarPay is not configured yet — add AAMARPAY_STORE_ID and AAMARPAY_SIGNATURE_KEY in Netlify env vars' };
    return { storeId, signatureKey, base: live ? 'https://secure.aamarpay.com' : 'https://sandbox.aamarpay.com' };
  }
  if (gateway === 'stripe') {
    const secretKey = process.env.STRIPE_SECRET_KEY || '';
    if (!secretKey) return { error: 'Stripe is not configured yet — add STRIPE_SECRET_KEY in Netlify env vars' };
    return { secretKey, base: 'https://api.stripe.com' };
  }
  return { error: `Unknown gateway: ${gateway}` };
}

export function makeTranId(pack) {
  // <= 32 chars (aamarPay limit); pack code embedded so callbacks can price-check.
  return `MP${pack.code}${Date.now().toString(36)}${randomBytes(4).toString('hex')}`.toUpperCase();
}
export function packFromTranId(tranId = '') {
  const m = String(tranId).toUpperCase().match(/^MP([SCT])/);
  return m ? CODE_TO_PACK[m[1]] : null;
}

// ---- signed unlock token (no DB) ----
const b64url = (buf) => Buffer.from(buf).toString('base64url');
function unlockSecret() {
  if (process.env.UNLOCK_SECRET) return process.env.UNLOCK_SECRET;
  if (mode() === 'live') return null; // fail closed in live
  return 'mojipop-sandbox-unlock-secret-change-me';
}
export function signUnlock({ packId, tranId, email, gateway }) {
  const secret = unlockSecret();
  if (!secret) return null;
  const payload = { packId, tranId, email, gateway, exp: Math.floor(Date.now() / 1000) + 365 * 24 * 3600 };
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(createHmac('sha256', secret).update(body).digest());
  return `${body}.${sig}`;
}
export function verifyUnlock(token = '') {
  const secret = unlockSecret();
  if (!secret) return { valid: false, error: 'UNLOCK_SECRET is not configured' };
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return { valid: false };
  const expected = b64url(createHmac('sha256', secret).update(body).digest());
  const a = Buffer.from(sig); const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { valid: false };
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return { valid: false, error: 'expired' };
    if (!PACKS[payload.packId]) return { valid: false };
    return { valid: true, ...payload };
  } catch { return { valid: false }; }
}

// ---- HTTP helpers (Netlify Functions v1 event shape) ----
export const json = (statusCode, obj) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(obj),
});
export const redirect = (location) => ({ statusCode: 303, headers: { location }, body: '' });

export function parseBody(event) {
  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  const type = (event.headers?.['content-type'] || event.headers?.['Content-Type'] || '').toLowerCase();
  if (type.includes('application/json')) { try { return JSON.parse(raw || '{}'); } catch { return {}; } }
  if (type.includes('application/x-www-form-urlencoded') || raw.includes('=')) {
    return Object.fromEntries(new URLSearchParams(raw));
  }
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}
export const query = (event) => event.queryStringParameters || {};

export async function fetchJson(url, options = {}, timeoutMs = 20000) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { /* gateway returned non-JSON */ }
  return { status: res.status, data, text };
}
export const form = (obj) => new URLSearchParams(
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null)),
).toString();
export const amountEq = (a, b) => Math.abs(Number(a) - Number(b)) < 0.01;
