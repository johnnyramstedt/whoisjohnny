// POST /knows/count : how far the Nobodies travel.
// Saves what happened to a link, never who did it: no name, no address, no cookie, no IP.
// The live site starts its keys with kl: and the test addresses with kn:, so tests never mix with the real count.
//   kn:v:<time><random>  somebody came to the page without a friend's link
//   kn:s:<code>          a link was sent (WhatsApp or copied), and which link led to it
//   kn:o:<code>          a sent link was opened
//   kn:a:<code>:<answer> the receiver pressed Fair (fair) or This is not me (deny)
// Sent and opened also keep the country, as Cloudflare reads it from the connection. Never anything closer.
// Everything needed is in the metadata, so /knows/spread only has to list the keys.

import { read, CODE } from '../../assets/knows.js';
import { countPrefix } from '../_lib/admin.js';

const YEAR = 365 * 86400, FROM = ['tiktok', 'instagram', 'youtube', 'facebook', 'site'];
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp\/|headlesschrome/i;
const DAY_MAX = 400; // per server instance: a flood must not use up the writes that adoptions need
let day = '', used = 0;

export async function onRequestPost({ request, env }) {
  const done = new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  const ua = request.headers.get('user-agent') || '', kv = env.NOBODIES;
  if (!kv || BOT.test(ua) || request.headers.get('origin') !== new URL(request.url).origin) return done;
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  if (used >= DAY_MAX) return done;
  try {
    const d = JSON.parse((await request.text()).slice(0, 500)), c = read(d.id), t = Date.now(), K = countPrefix(request.url);
    const cc = (request.cf && request.cf.country) || '', land = /^[A-Z]{2}$/.test(cc) && cc !== 'XX' ? cc : '';
    const from = /musical_ly|bytedance|tiktok/i.test(ua) ? 'tiktok' : FROM.includes(d.from) ? d.from : '';
    const save = (key, metadata) => { used++; return kv.put(key, '', { metadata, expirationTtl: YEAR }); };
    if (d.k === 'visit') {
      await save(K + 'v:' + t.toString(36) + Math.random().toString(36).slice(2, 7), { t, f: from });
    } else if (c && CODE.test(d.code)) {
      if (d.k === 'sent' && await kv.get(K + 's:' + d.code) === null) {
        await save(K + 's:' + d.code, { t, c: c.id, p: CODE.test(d.parent) && d.parent !== d.code ? d.parent : '', f: from, v: d.via === 'copy' ? 'copy' : 'whatsapp', l: land });
      } else if (d.k === 'open') {
        const old = (await kv.getWithMetadata(K + 'o:' + d.code)).metadata;
        if (!old || old.n < 50) await save(K + 'o:' + d.code, { t: old ? old.t : t, c: c.id, n: old ? old.n + 1 : 1, l: [...new Set([...(old && old.l || []), land])].filter(Boolean).slice(0, 20) });
      } else if (d.k === 'answer' && ['fair', 'deny'].includes(d.a)) {
        const key = K + 'a:' + d.code + ':' + d.a;
        if (await kv.get(key) === null) await save(key, { t, c: c.id });
      }
    }
  } catch (e) { /* counting must never get in the way */ }
  return done;
}
