import { siteUrl, redirect } from './_shared.mjs';
export async function handler(event) {
  return redirect(`${siteUrl(event)}/?payment=cancelled`);
}
