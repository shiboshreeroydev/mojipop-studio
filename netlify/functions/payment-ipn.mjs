// SSLCommerz IPN listener: validates the transaction server-side and logs it.
// (No DB — the buyer's unlock comes from the verified success redirect.)
import { gatewayConfig, packFromTranId, json, parseBody, fetchJson, amountEq } from './_shared.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const body = parseBody(event);
  const cfg = gatewayConfig('sslcommerz');
  if (cfg.error) return json(503, { error: cfg.error });
  const pack = packFromTranId(body.tran_id || '');
  let validated = false;
  if (body.val_id && pack) {
    try {
      const url = `${cfg.base}/validator/api/validationserverAPI.php?` + new URLSearchParams({
        val_id: body.val_id, store_id: cfg.storeId, store_passwd: cfg.storePasswd, format: 'json',
      });
      const { data } = await fetchJson(url);
      validated = Boolean(data && ['VALID', 'VALIDATED'].includes(data.status)
        && data.tran_id === body.tran_id && amountEq(data.amount, pack.bdt));
    } catch (err) {
      console.error('IPN validation error', err.message);
    }
  }
  console.log('SSLCommerz IPN', { tran_id: body.tran_id, status: body.status, validated });
  return json(200, { received: true, validated });
}
