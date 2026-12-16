// Stripe webhook: verifies Stripe-Signature HMAC, handles
// checkout.session.completed. Fails closed without STRIPE_WEBHOOK_SECRET.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { json } from './_shared.mjs';

export function verifyStripeSignature(rawBody, header, secret, toleranceSec = 300) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => {
    const i = p.indexOf('=');
    return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
  }));
  const t = Number(parts.t);
  if (!t || Math.abs(Math.floor(Date.now() / 1000) - t) > toleranceSec) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex');
  const sigs = header.split(',').filter((p) => p.trim().startsWith('v1=')).map((p) => p.trim().slice(3));
  return sigs.some((sig) => {
    const a = Buffer.from(sig); const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (!secret) return json(503, { error: 'Stripe webhook is not configured yet — add STRIPE_WEBHOOK_SECRET in Netlify env vars' });
  const rawBody = event.isBase64Encoded
    ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  const header = event.headers?.['stripe-signature'] || event.headers?.['Stripe-Signature'] || '';
  if (!verifyStripeSignature(rawBody, header, secret)) {
    return json(400, { error: 'Invalid Stripe signature' });
  }
  let evt;
  try { evt = JSON.parse(rawBody); } catch { return json(400, { error: 'Invalid JSON' }); }
  if (evt.type === 'checkout.session.completed') {
    const s = evt.data?.object || {};
    console.log('Stripe checkout completed', {
      id: s.id, payment_status: s.payment_status,
      packId: s.metadata?.packId, tranId: s.metadata?.tranId,
    });
  }
  return json(200, { received: true });
}
