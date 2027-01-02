// The key to Johnny's private pages (/admin and /knows/spread).
// The key is not in the code, only its SHA-256 hash.
const ADMIN_HASH = '15201e2ed80f029ee0472001b2208bb3a2f6f082b05750411bab1cff32fd7519';

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export async function isAdmin(key) { return !!key && await sha(key) === ADMIN_HASH; }
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const H = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer' };

// Names and metadata of every KV entry that starts with prefix.
export async function listAll(kv, prefix) {
  const out = []; let cursor;
  do { const r = await kv.list({ prefix, cursor }); out.push(...r.keys); cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return out;
}
