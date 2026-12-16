// POST { gateway, packId, name, email, phone } -> { paymentUrl, tranId }
// Amount is looked up server-side from PACKS; client amounts are ignored.
import { PACKS, gatewayConfig, makeTranId, siteUrl, json, parseBody, fetchJson, form } from './_shared.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const { gateway, packId, name, email, phone } = parseBody(event);
  const pack = PACKS[packId];
  if (!pack) return json(400, { error: 'Unknown pack' });
  if (!name || String(name).trim().length < 2) return json(400, { error: 'Please enter your name' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) return json(400, { error: 'Please enter a valid email' });
  if (gateway !== 'stripe' && !/^(\+?880|0)1[3-9]\d{8}$/.test(String(phone || '').replace(/[\s-]/g, ''))) {
    return json(400, { error: 'Please enter a valid Bangladeshi mobile number (01XXXXXXXXX)' });
  }
  const cfg = gatewayConfig(gateway);
  if (cfg.error) return json(503, { error: cfg.error });

  const site = siteUrl(event);
  const tranId = makeTranId(pack);
  const cb = (fn, extra = '') => `${site}/.netlify/functions/${fn}?gateway=${gateway}${extra}`;

  try {
    if (gateway === 'sslcommerz') {
      const { data, text } = await fetchJson(`${cfg.base}/gwprocess/v4/api.php`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: form({
          store_id: cfg.storeId, store_passwd: cfg.storePasswd,
          total_amount: pack.bdt, currency: 'BDT', tran_id: tranId,
          success_url: cb('payment-success'), fail_url: cb('payment-fail'), cancel_url: cb('payment-cancel'),
          ipn_url: `${site}/.netlify/functions/payment-ipn`,
          cus_name: name, cus_email: email, cus_add1: 'Dhaka', cus_city: 'Dhaka',
          cus_country: 'Bangladesh', cus_phone: phone,
          shipping_method: 'NO', product_name: pack.name,
          product_category: 'Digital', product_profile: 'general',
          value_a: pack.id, value_b: email,
        }),
      });
      if (data?.status === 'SUCCESS' && data.GatewayPageURL) {
        return json(200, { paymentUrl: data.GatewayPageURL, tranId });
      }
      return json(502, { error: `SSLCommerz session failed: ${data?.failedreason || data?.status || text.slice(0, 160) || 'no response'}` });
    }

    if (gateway === 'aamarpay') {
      const { data, text } = await fetchJson(`${cfg.base}/index.php`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: form({
          store_id: cfg.storeId, signature_key: cfg.signatureKey,
          tran_id: tranId, amount: pack.bdt, currency: 'BDT',
          cus_name: name, cus_email: email, cus_phone: phone,
          desc: pack.name, type: 'json',
          success_url: cb('payment-success'), fail_url: cb('payment-fail'), cancel_url: cb('payment-cancel'),
          opt_a: pack.id, opt_b: email,
        }),
      });
      const paymentUrl = data?.payment_url || data?.paymentUrl;
      if (paymentUrl) return json(200, { paymentUrl, tranId });
      return json(502, { error: `aamarPay initiate failed: ${data?.message || text.slice(0, 160) || 'no response'}` });
    }

    if (gateway === 'stripe') {
      const { data } = await fetchJson(`${cfg.base}/v1/checkout/sessions`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${cfg.secretKey}`,
          'content-type': 'application/x-www-form-urlencoded',
        },
        body: form({
          mode: 'payment',
          'line_items[0][quantity]': 1,
          'line_items[0][price_data][currency]': 'usd',
          'line_items[0][price_data][unit_amount]': pack.usdCents,
          'line_items[0][price_data][product_data][name]': pack.name,
          customer_email: email,
          client_reference_id: tranId,
          'metadata[packId]': pack.id,
          'metadata[tranId]': tranId,
          success_url: `${cb('payment-success')}&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: cb('payment-cancel'),
        }),
      });
      if (data?.url) return json(200, { paymentUrl: data.url, tranId });
      return json(502, { error: `Stripe session failed: ${data?.error?.message || 'no response'}` });
    }

    return json(400, { error: 'Unknown gateway' });
  } catch (err) {
    return json(502, { error: `Could not reach ${gateway}: ${err.message}` });
  }
}
