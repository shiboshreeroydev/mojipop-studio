// Gateway success callback. NEVER trusts the callback alone — always
// re-verifies server-side with the gateway before issuing an unlock token.
import {
  PACKS, gatewayConfig, packFromTranId, signUnlock, siteUrl,
  redirect, parseBody, query, fetchJson, amountEq,
} from './_shared.mjs';

async function verifySslcommerz(body) {
  const cfg = gatewayConfig('sslcommerz');
  if (cfg.error) return null;
  const tranId = body.tran_id || '';
  const pack = packFromTranId(tranId);
  if (!pack || !body.val_id) return null;
  const url = `${cfg.base}/validator/api/validationserverAPI.php?` + new URLSearchParams({
    val_id: body.val_id, store_id: cfg.storeId, store_passwd: cfg.storePasswd, format: 'json',
  });
  const { data } = await fetchJson(url);
  if (!data) return null;
  const ok = ['VALID', 'VALIDATED'].includes(data.status)
    && data.tran_id === tranId
    && amountEq(data.amount, pack.bdt)
    && String(data.currency || 'BDT').toUpperCase() === 'BDT';
  return ok ? { pack, tranId, email: data.cus_email || body.cus_email || body.value_b || '' } : null;
}

async function verifyAamarpay(body) {
  const cfg = gatewayConfig('aamarpay');
  if (cfg.error) return null;
  const tranId = body.mer_txnid || body.tran_id || '';
  const pack = packFromTranId(tranId);
  if (!pack) return null;
  const url = `${cfg.base}/api/v1/trxcheck/request.php?` + new URLSearchParams({
    request_id: tranId, store_id: cfg.storeId, signature_key: cfg.signatureKey, type: 'json',
  });
  const { data } = await fetchJson(url);
  if (!data) return null;
  const currency = String(data.currency_merchant || data.amount_currency || data.currency || 'BDT').toUpperCase();
  const ok = String(data.status_code) === '2'
    && (data.mer_txnid === tranId || !data.mer_txnid)
    && amountEq(data.amount, pack.bdt)
    && currency === 'BDT';
  return ok ? { pack, tranId, email: data.cus_email || body.cus_email || body.opt_b || '' } : null;
}

async function verifyStripe(event) {
  const cfg = gatewayConfig('stripe');
  if (cfg.error) return null;
  const sessionId = query(event).session_id;
  if (!sessionId) return null;
  const { data } = await fetchJson(`${cfg.base}/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { authorization: `Bearer ${cfg.secretKey}` },
  });
  if (!data) return null;
  const pack = PACKS[data.metadata?.packId] || packFromTranId(data.metadata?.tranId || data.client_reference_id || '');
  if (!pack) return null;
  const ok = data.payment_status === 'paid'
    && Number(data.amount_total) === pack.usdCents
    && String(data.currency || 'usd').toLowerCase() === 'usd';
  return ok ? {
    pack,
    tranId: data.metadata?.tranId || data.client_reference_id || sessionId,
    email: data.customer_details?.email || data.customer_email || '',
  } : null;
}

export async function handler(event) {
  const site = siteUrl(event);
  const gateway = query(event).gateway || parseBody(event).gateway || '';
  let verified = null;
  try {
    if (gateway === 'sslcommerz') verified = await verifySslcommerz(parseBody(event));
    else if (gateway === 'aamarpay') verified = await verifyAamarpay(parseBody(event));
    else if (gateway === 'stripe') verified = await verifyStripe(event);
  } catch (err) {
    console.error('payment-success verification error', gateway, err.message);
  }
  if (!verified) return redirect(`${site}/?payment=failed`);
  const token = signUnlock({
    packId: verified.pack.id, tranId: verified.tranId,
    email: verified.email, gateway,
  });
  if (!token) return redirect(`${site}/?payment=failed`);
  return redirect(`${site}/?payment=success&token=${encodeURIComponent(token)}`);
}
