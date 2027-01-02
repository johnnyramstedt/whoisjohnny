// The keys to Johnny's private pages. The keys are not in the code, only their SHA-256 hashes.
// ADMIN opens both /admin (with the email list) and /knows/spread. SPREAD opens only /knows/spread.
const ADMIN_HASH = '15201e2ed80f029ee0472001b2208bb3a2f6f082b05750411bab1cff32fd7519';
const SPREAD_HASH = '6d9314454618c487f78c9598f29e91e30af0418114e6de44de6903ddd7c742b8';

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export async function isAdmin(key) { return !!key && await sha(key) === ADMIN_HASH; }
export async function canSeeSpread(key) { return !!key && [ADMIN_HASH, SPREAD_HASH].includes(await sha(key)); }
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const H = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' };

// Where the /knows counts are kept: the live site and the test addresses apart.
export const countPrefix = url => /(^|\.)whoisjohnny\.com$/.test(new URL(url).hostname) ? 'kl:' : 'kn:';

// Names and metadata of every KV entry that starts with prefix.
export async function listAll(kv, prefix) {
  const out = []; let cursor;
  do { const r = await kv.list({ prefix, cursor }); out.push(...r.keys); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return out;
}
