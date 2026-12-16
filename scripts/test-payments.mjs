// Local harness: mock-fetch unit tests + real sandbox attempts.
// Run: node scripts/test-payments.mjs
import { createHmac } from 'node:crypto';

process.env.PAYMENT_MODE = 'sandbox';
process.env.SITE_URL = 'https://mojipop-studio.netlify.app';
delete process.env.SSLCOMMERZ_STORE_ID; delete process.env.SSLCOMMERZ_STORE_PASSWD;
delete process.env.AAMARPAY_STORE_ID; delete process.env.AAMARPAY_SIGNATURE_KEY;
delete process.env.STRIPE_SECRET_KEY; delete process.env.STRIPE_WEBHOOK_SECRET;
delete process.env.UNLOCK_SECRET;

const { handler: createPayment } = await import('../netlify/functions/create-payment.mjs');
const { handler: paymentSuccess } = await import('../netlify/functions/payment-success.mjs');
const { handler: verifyUnlockFn } = await import('../netlify/functions/verify-unlock.mjs');
const { handler: stripeWebhook } = await import('../netlify/functions/stripe-webhook.mjs');
const { signUnlock, verifyUnlock } = await import('../netlify/functions/_shared.mjs');

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  cond ? pass++ : fail++;
};
const ev = (body, qs = {}, headers = {}) => ({
  httpMethod: 'POST', headers: { 'content-type': 'application/json', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body), queryStringParameters: qs,
});
const realFetch = globalThis.fetch;
let mock; // (url, opts) => ({status, json})
globalThis.fetch = async (url, opts = {}) => {
  const r = mock(String(url), opts);
  return { status: r.status || 200, text: async () => JSON.stringify(r.json) };
};
const buyer = { packId: 'creator', name: 'Test Buyer', email: 'test@example.com', phone: '01712345678' };

// --- mock: SSLCommerz create ---
let seen;
mock = (url, opts) => { seen = { url, body: new URLSearchParams(opts.body) };
  return { json: { status: 'SUCCESS', GatewayPageURL: 'https://sandbox.sslcommerz.com/gwprocess/v4/gw.php?Q=PAY&SESSIONKEY=x' } }; };
let res = await createPayment(ev({ gateway: 'sslcommerz', ...buyer, amount: 1 }));
let data = JSON.parse(res.body);
check('sslcommerz create returns gateway URL', res.statusCode === 200 && data.paymentUrl.includes('sandbox.sslcommerz.com'));
check('sslcommerz amount is server price 999 (client amount ignored)', seen.body.get('total_amount') === '999');
check('sslcommerz sandbox store + tran_id + ipn', seen.body.get('store_id') === 'testbox' && /^MPC/.test(seen.body.get('tran_id')) && seen.body.get('ipn_url').includes('payment-ipn'));
const sslTran = data.tranId;

// --- mock: aamarPay create ---
mock = (url, opts) => { seen = { url, body: new URLSearchParams(opts.body) };
  return { json: { result: 'true', payment_url: 'https://sandbox.aamarpay.com/paynow.php?track=AAM123' } }; };
res = await createPayment(ev({ gateway: 'aamarpay', ...buyer }));
data = JSON.parse(res.body);
check('aamarpay create returns payment_url', res.statusCode === 200 && data.paymentUrl.includes('sandbox.aamarpay.com'));
check('aamarpay amount 999 + type json + tran<=32', seen.body.get('amount') === '999' && seen.body.get('type') === 'json' && seen.body.get('tran_id').length <= 32);
const aamarTran = data.tranId;

// --- Stripe fail-closed, then mock create ---
res = await createPayment(ev({ gateway: 'stripe', ...buyer }));
check('stripe without key fails closed 503', res.statusCode === 503 && JSON.parse(res.body).error.includes('STRIPE_SECRET_KEY'));
process.env.STRIPE_SECRET_KEY = 'sk_test_mock_only';
mock = (url, opts) => { seen = { url, opts, body: new URLSearchParams(opts.body) };
  return { json: { id: 'cs_test_123', url: 'https://checkout.stripe.com/c/pay/cs_test_123' } }; };
res = await createPayment(ev({ gateway: 'stripe', ...buyer }));
data = JSON.parse(res.body);
check('stripe create returns checkout url', res.statusCode === 200 && data.paymentUrl.includes('checkout.stripe.com'));
check('stripe auth header + amount 999 cents + metadata',
  seen.opts.headers.authorization === 'Bearer sk_test_mock_only'
  && seen.body.get('line_items[0][price_data][unit_amount]') === '999'
  && seen.body.get('metadata[packId]') === 'creator'
  && seen.body.get('success_url').includes('{CHECKOUT_SESSION_ID}'));

// --- success verification: SSL valid / invalid ---
const formEv = (obj, qs) => ({ httpMethod: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams(obj).toString(), queryStringParameters: qs });
mock = () => ({ json: { status: 'VALID', tran_id: sslTran, amount: '999.00', currency: 'BDT', cus_email: 'test@example.com' } });
res = await paymentSuccess(formEv({ tran_id: sslTran, val_id: 'VAL123', status: 'VALID' }, { gateway: 'sslcommerz' }));
check('sslcommerz VALID callback unlocks (303 + token)', res.statusCode === 303 && res.headers.location.includes('payment=success&token='));
const token = decodeURIComponent(res.headers.location.split('token=')[1]);
mock = () => ({ json: { status: 'INVALID_TRANSACTION' } });
res = await paymentSuccess(formEv({ tran_id: sslTran, val_id: 'FAKE', status: 'VALID' }, { gateway: 'sslcommerz' }));
check('sslcommerz fake val_id does NOT unlock', res.headers.location.includes('payment=failed'));

// --- aamarPay verify: status_code 2 + amount; wrong amount fails ---
mock = () => ({ json: { status_code: '2', mer_txnid: aamarTran, amount: '999.00', currency_merchant: 'BDT' } });
res = await paymentSuccess(formEv({ mer_txnid: aamarTran, pay_status: 'Successful', status_code: '2' }, { gateway: 'aamarpay' }));
check('aamarpay status_code=2 unlocks', res.headers.location.includes('payment=success&token='));
mock = () => ({ json: { status_code: '2', mer_txnid: aamarTran, amount: '1.00', currency_merchant: 'BDT' } });
res = await paymentSuccess(formEv({ mer_txnid: aamarTran, status_code: '2' }, { gateway: 'aamarpay' }));
check('aamarpay wrong amount does NOT unlock', res.headers.location.includes('payment=failed'));

// --- Stripe success paid vs unpaid ---
mock = () => ({ json: { payment_status: 'paid', amount_total: 999, currency: 'usd',
  metadata: { packId: 'creator', tranId: 'MPCSTRIPE1' }, customer_email: 'test@example.com' } });
res = await paymentSuccess({ httpMethod: 'GET', headers: {}, body: '', queryStringParameters: { gateway: 'stripe', session_id: 'cs_test_123' } });
check('stripe paid session unlocks', res.headers.location.includes('payment=success&token='));
mock = () => ({ json: { payment_status: 'unpaid', amount_total: 999, currency: 'usd', metadata: { packId: 'creator' } } });
res = await paymentSuccess({ httpMethod: 'GET', headers: {}, body: '', queryStringParameters: { gateway: 'stripe', session_id: 'cs_test_123' } });
check('stripe unpaid session does NOT unlock', res.headers.location.includes('payment=failed'));
delete process.env.STRIPE_SECRET_KEY;

// --- token verify / tamper ---
res = await verifyUnlockFn(ev({ token }));
data = JSON.parse(res.body);
check('verify-unlock valid token', data.valid === true && data.packId === 'creator');
res = await verifyUnlockFn(ev({ token: token.slice(0, -3) + 'abc' }));
check('verify-unlock tampered token rejected', JSON.parse(res.body).valid === false);
check('sign/verify roundtrip', verifyUnlock(signUnlock({ packId: 'starter', tranId: 'MPSX', email: 'a@b.c', gateway: 'sslcommerz' })).valid);

// --- Stripe webhook signature ---
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_mock_only';
const payload = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_1', payment_status: 'paid', metadata: { packId: 'creator' } } } });
const t = Math.floor(Date.now() / 1000);
const sig = createHmac('sha256', 'whsec_mock_only').update(`${t}.${payload}`).digest('hex');
res = await stripeWebhook({ httpMethod: 'POST', headers: { 'stripe-signature': `t=${t},v1=${sig}` }, body: payload, queryStringParameters: {} });
check('stripe webhook valid signature 200', res.statusCode === 200);
res = await stripeWebhook({ httpMethod: 'POST', headers: { 'stripe-signature': `t=${t},v1=deadbeef` }, body: payload, queryStringParameters: {} });
check('stripe webhook invalid signature 400', res.statusCode === 400);
delete process.env.STRIPE_WEBHOOK_SECRET;

// --- live mode fail-closed ---
process.env.PAYMENT_MODE = 'live';
for (const gw of ['sslcommerz', 'aamarpay', 'stripe']) {
  res = await createPayment(ev({ gateway: gw, ...buyer }));
  check(`live ${gw} without credentials fails closed`, res.statusCode === 503);
}
check('live signUnlock without UNLOCK_SECRET returns null',
  signUnlock({ packId: 'starter', tranId: 'MPSX', email: 'a@b.c', gateway: 'sslcommerz' }) === null);
process.env.PAYMENT_MODE = 'sandbox';

console.log(`\nMock tests: ${pass} passed, ${fail} failed`);

// --- REAL sandbox attempts (network may be blocked from this VM) ---
globalThis.fetch = realFetch;
for (const gw of ['sslcommerz', 'aamarpay']) {
  try {
    res = await createPayment(ev({ gateway: gw, ...buyer }));
    data = JSON.parse(res.body);
    console.log(`REAL ${gw}: HTTP ${res.statusCode} ${data.paymentUrl ? 'paymentUrl host=' + new URL(data.paymentUrl).host + ' tranId=' + data.tranId : 'error=' + data.error}`);
  } catch (e) { console.log(`REAL ${gw}: exception ${e.message}`); }
}
process.exit(fail ? 1 : 0);
