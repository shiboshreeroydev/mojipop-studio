import { verifyUnlock, json, parseBody } from './_shared.mjs';

export async function handler(event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const { token } = parseBody(event);
  const result = verifyUnlock(token || '');
  if (!result.valid) return json(200, { valid: false });
  return json(200, {
    valid: true, packId: result.packId, tranId: result.tranId,
    email: result.email, gateway: result.gateway,
  });
}
