// WhoIsJohnny? Nobodies: the server side.
// Runs on Cloudflare Pages Functions. Answers everything under /api/.
//
// Needs in Cloudflare (Settings > Bindings / Variables and secrets):
//   NOBODIES          KV namespace binding (the shelf and the register live here)
//   POLAR_TOKEN       Polar Organization Access Token (secret)
//   POLAR_PRODUCT_ID  Id of the EUR 9 product in Polar
//   RESEND_KEY        Resend API key (secret). Optional: without it no email is sent.
//   NOTIFY_EMAIL      Optional. Where the note about each adoption goes (default hello@whoisjohnny.com).
//   POLAR_API         Optional. Set to https://sandbox-api.polar.sh to test with Polar's sandbox.

import { nameOf, pad, label, isXmas, XMAS_ON, XMAS_FROM, XMAS_TO, setXmasMax, cityRow, xmasOpen, xmasOpenAt, adventDoor } from '../../assets/nobody.js';

const START = 50;        // Nobodies on the first shelf
const REFILL_AT = 20;    // when fewer than this are left (regular and Christmas, counted apart)...
const LITTER = 20;       // ...this many new ones arrive
const HOLD_MS = 15 * 60 * 1000; // a chosen Nobody is held for 15 minutes while paying
const PRICE = 9;
// Automatic mail goes out from the subdomain, so hello@whoisjohnny.com keeps its own good name. Replies still go to hello@.
const FROM_ADDR = 'nobodies@mail.whoisjohnny.com';
const FALLBACK_ADDR = 'hello@whoisjohnny.com';
const FROM = 'WhoIsJohnny? <' + FROM_ADDR + '>';
// The Christmas Nobodies are free until Christmas Day is over (Helsinki time).
// No payment, no Polar: the email is asked on the page. One per email address.
const XMAS_FREE_UNTIL = Date.parse('2026-12-25T22:00:00Z');
const xmasFree = () => Date.now() < XMAS_FREE_UNTIL;
// For now every Nobody is free: no payment, no Polar. Set to false to bring payment back.
const ALL_FREE = true;
const FREE_PER_EMAIL = 0; // Most Nobodies one email can take in all (for itself or as gifts). 0 = no limit.
const PER_IP_HOUR = 10;   // Most free Nobodies one IP address can take in an hour. 0 = no limit.
const GIFT_MAILS_PER_IP_DAY = 3; // Most gifts one IP address can have emailed to a receiver in a day. 0 = no limit.
const DAILY_MAX = 150;    // Most Nobodies that can be adopted on the whole site in one day (UTC). 0 = no limit.

// ---------------------------------------------------------------- keeping it friendly
// No links anywhere people type (names, city, note), and no rude words in what is shown or sent.
const LINKISH = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|ru|cn|xyz|info|biz|link|top|click|me|co|app|site|online|shop|store|live|fun|win|vip|tk|ml|ga|gq|cf|ly|gl|gg|to|cc|ws|pw|su|fi|se|eu|uk|de)\b|\b[a-z0-9-]+\s*(\[dot\]|\(dot\))\s*[a-z]{2,}\b|t\.me\/|bit\.ly|@[a-z0-9_]{3,}|[^\s@]+@[^\s@]+\.[a-z]{2,})/i;
const RUDE = ['fuck','fucking','fucker','motherfucker','shit','bullshit','cunt','bitch','whore','slut','cock','pussy','asshole','bastard','wanker','twat','porn','porno','rape','rapist','nigger','nigga','faggot','fag','retard','kike','spic','chink','paki','tranny','nazi','hitler','heil','kkk',
  'fitta','kuk','hora','horunge','jävla','javla','jävlar','neger','mongo','våldtäkt','knulla','skit',
  'vittu','perkele','paska','huora','kyrpä','kyrpa','neekeri','mulkku','runkkari','saatana','helvetti'];
function plain(t) {
  return String(t || '').toLowerCase().normalize('NFKC')
    .replace(/[0@4]/g, m => ({ '0': 'o', '@': 'a', '4': 'a' })[m]).replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[5$]/g, 's').replace(/7/g, 't');
}
function rude(t) {
  // Letters spelled out one by one ("f.u.c.k", "f u c k") are joined back into a word first.
  const joined = plain(t).replace(/\b(?:[a-zåäö][\s.\-_*]+){2,}[a-zåäö]\b/g, m => m.replace(/[^a-zåäö]/g, ''));
  const words = joined.split(/[^a-zåäöüéè]+/).filter(Boolean);
  const squashed = plain(t).replace(/[^a-zåäöüéè]/g, ''); // f.u.c.k, f u c k
  return words.some(w => RUDE.includes(w)) || RUDE.some(w => w.length >= 5 && squashed.includes(w));
}
// Returns an error text if something typed is not allowed, or '' when all is fine.
function unfriendly(fields) {
  for (const [what, v] of fields) {
    if (!v) continue;
    if (LINKISH.test(v)) return 'Please leave out links and web addresses (' + what + '). Plain words only.';
    if (rude(v)) return 'Please keep it friendly (' + what + '). Some words cannot be used here.';
  }
  return '';
}
const dayKey = () => new Date().toISOString().slice(0, 10);

export async function onRequest(ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '');
  try {
    if (!env.NOBODIES) return json({ error: 'The KV binding NOBODIES is missing in Cloudflare.' }, 500);
    if (route === 'shelf' && request.method === 'GET') return json(await shelf(env, url, ctx));
    // How many Nobodies exist right now (used by the nightly copy to Google Drive).
    if (route === 'count' && request.method === 'GET') { const ix = await getIndex(env); return json({ max: ix.max, xmax: XMAS_TO }); }
    if (route === 'adopt' && request.method === 'POST') return await adopt(request, env, url, ctx);
    if (route === 'done' && request.method === 'GET') return await done(env, url, ctx);
    if (route === 'nobody' && request.method === 'GET') return await one(env, url);
    if (route === 'news' && request.method === 'POST') return await news(request, env);
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: String(e && e.message || e) }, 500);
  }
}

// ---------------------------------------------------------------- helpers
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
function clean(s, max) { return String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// The whole shelf and register in one KV entry, so a page view costs one read.
async function getIndex(env) {
  const ix = await env.NOBODIES.get('index', 'json');
  const out = ix || { max: START, owned: {}, holds: {} };
  setXmasMax(out.xmax || XMAS_TO);
  return out;
}
async function putIndex(env, ix) { await env.NOBODIES.put('index', JSON.stringify(ix)); }

function freeList(ix) {
  const now = Date.now(), out = [];
  for (let n = 1; n <= ix.max; n++) {
    if (ix.owned[n]) continue;
    const h = ix.holds[n];
    if (h && h.u > now) continue;
    out.push(n);
  }
  return out;
}
function freeXmas(ix) {
  if (!XMAS_ON) return []; // put away for now
  const now = Date.now(), out = [];
  for (let n = XMAS_FROM; n <= XMAS_TO; n++) {
    if (ix.owned[n] || !xmasOpen(n, now)) continue; // behind a door of the advent calendar not yet opened
    const h = ix.holds[n];
    if (h && h.u > now) continue;
    out.push(n);
  }
  return out;
}
const onShelf = (ix, no) => (XMAS_ON && isXmas(no) && xmasOpen(no)) || (no >= 1 && no <= ix.max);

async function polar(env, path, opts = {}) {
  const base = env.POLAR_API || 'https://api.polar.sh';
  const r = await fetch(base + path, {
    ...opts,
    headers: { authorization: 'Bearer ' + env.POLAR_TOKEN, 'content-type': 'application/json', accept: 'application/json' },
  });
  const t = await r.text();
  let d; try { d = JSON.parse(t); } catch { d = { raw: t }; }
  if (!r.ok) throw new Error('Polar said ' + r.status + ': ' + (d.detail ? JSON.stringify(d.detail) : t.slice(0, 300)));
  return d;
}

async function keyFor(checkoutId, no) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nobody:' + no + ':' + checkoutId));
  return [...new Uint8Array(buf)].slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------- shelf
// Owners who asked to show another name in the register. Applied once, on the next shelf view.
const OWNER_FIX = { 1: 'MB', 3: 'Anonymous' };

async function shelf(env, url, ctx) {
  const ix = await getIndex(env);
  let changed = false;
  for (const [n, name] of Object.entries(OWNER_FIX)) {
    if (!ix.owned[n] || ix.owned[n].o === name) continue;
    ix.owned[n].o = name; changed = true;
    const rec = await env.NOBODIES.get('own:' + n, 'json');
    if (rec) { rec.o = name; await env.NOBODIES.put('own:' + n, JSON.stringify(rec)); }
  }
  const now = Date.now();

  // Holds that ran out: check with Polar whether they were paid after all.
  let checks = 0;
  for (const n of Object.keys(ix.holds)) {
    const h = ix.holds[n];
    if (h.u > now) continue;
    if (checks >= 3) continue;
    checks++;
    try {
      const co = await polar(env, '/v1/checkouts/' + h.k);
      if (co.status === 'succeeded') {
        const r = await finalize(env, co, ix); changed = true;
        if (r.isNew) ctx.waitUntil(deliver(env, co, r, url.origin));
      }
      else if (co.status === 'open' || co.status === 'confirmed') { h.u = now + 5 * 60 * 1000; changed = true; }
      else { delete ix.holds[n]; changed = true; }
    } catch (e) {
      if (now - h.u > 24 * 3600 * 1000) { delete ix.holds[n]; changed = true; }
    }
  }

  // Refill: when fewer than REFILL_AT are left, LITTER new ones arrive. The same for the Christmas ones.
  if (freeList(ix).length < REFILL_AT) { ix.max += LITTER; ix.lastLitter = ix.max - LITTER + 1; changed = true; }
  if (XMAS_ON && freeXmas(ix).length < REFILL_AT && XMAS_TO + LITTER <= 9999) { ix.xmax = XMAS_TO + LITTER; setXmasMax(ix.xmax); changed = true; }
  if (changed) await putIndex(env, ix);

  const held = Object.keys(ix.holds).map(Number).filter(n => ix.holds[n].u > now && !ix.owned[n]);
  const geo = await placeCities(env, Object.values(ix.owned).map(o => o.c));
  const owned = Object.keys(ix.owned).map(Number).map(n => {
    const o = { no: n, owner: ix.owned[n].o, city: ix.owned[n].c, since: ix.owned[n].s };
    const g = geo[String(o.city).trim().toLowerCase()];
    if (g) o.at = g; // [lat, lon, country] for a city that is not in the built-in list
    return o;
  });
  return { price: ALL_FREE ? 0 : PRICE, allFree: ALL_FREE, xmasFree: xmasFree(), xmasFreeUntil: XMAS_FREE_UNTIL, max: ix.max, xmax: XMAS_TO, newFrom: ix.lastLitter || 0, free: freeList(ix), xmas: freeXmas(ix), held, owned };
}

// ---------------------------------------------------------------- map places
// Cities that are not in the built-in list are looked up once (Open-Meteo, free, no key)
// and remembered in KV under 'geo', so every adopted Nobody gets a dot on the world map.
async function placeCities(env, cities) {
  const geo = await env.NOBODIES.get('geo', 'json') || {};
  let looked = 0, changed = false;
  for (const city of new Set(cities)) {
    const k = String(city || '').trim().toLowerCase();
    if (!k || cityRow(city) || k in geo || looked >= 5) continue;
    looked++;
    const g = await geocode(city).catch(() => undefined);
    if (g === undefined) continue; // the lookup failed: try again next time
    geo[k] = g || 0; changed = true;  // 0 = no such place found
  }
  if (changed) await env.NOBODIES.put('geo', JSON.stringify(geo));
  return geo;
}

async function geocode(city) {
  // "Bracebridge, Ontario" -> look up "Bracebridge", prefer the result in Ontario.
  const parts = String(city).split(',').map(x => x.trim()).filter(Boolean);
  if (!parts.length) return null;
  const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&format=json&name=' + encodeURIComponent(parts[0]));
  if (!r.ok) return undefined;
  const list = (await r.json()).results || [];
  if (!list.length) return null;
  const hint = parts.slice(1).join(' ').toLowerCase();
  const pick = (hint && list.find(x => [x.admin1, x.country, x.country_code].some(v => v && hint.includes(String(v).toLowerCase())))) || list[0];
  return [Math.round(pick.latitude * 100) / 100, Math.round(pick.longitude * 100) / 100, pick.country || ''];
}

// ---------------------------------------------------------------- adopt
async function adopt(request, env, url, ctx) {
  const body = await request.json().catch(() => ({}));
  const no = parseInt(body.no, 10);
  const city = clean(body.city, 40);
  const owner = clean(body.owner, 30);
  const gift = !!body.gift;
  const toEmail = gift ? clean(body.toEmail, 120).toLowerCase() : '';
  const note = gift ? clean(body.note, 200) : '';
  const from = gift ? clean(body.from, 30) : '';
  if (!city) return json({ error: gift ? 'Please tell us the city they live in.' : 'Please tell us the city.' }, 400);
  if (toEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(toEmail)) return json({ error: 'Their email does not look right. Leave it empty to send the link yourself.' }, 400);
  const bad = unfriendly([['city', city], [gift ? 'their name' : 'your name', owner], ['from', from], ['the note', note]]);
  if (bad) return json({ error: bad }, 400);

  // The whole site takes at most DAILY_MAX adoptions a day, so a flood stops politely instead of using up
  // Cloudflare's and Resend's daily allowance and breaking the shop for everybody.
  const today = dayKey();
  const dayCount = DAILY_MAX ? parseInt(await env.NOBODIES.get('day:' + today) || '0', 10) : 0;
  if (DAILY_MAX && dayCount >= DAILY_MAX) return json({ error: 'That is all the Nobodies for today. The shelf opens again tomorrow. They will still be here.' }, 429);

  const ix = await getIndex(env);
  if (!onShelf(ix, no)) return json({ error: XMAS_ON && isXmas(no) ? nameOf(no) + ' is still behind door ' + adventDoor(no) + ' of the advent calendar. It comes out on ' + adventDoor(no) + ' December.' : 'That Nobody is not on the shelf.' }, 400);
  const done = await env.NOBODIES.get('own:' + no);
  if (ix.owned[no] || done) return json({ error: nameOf(no) + ' already belongs to somebody.', taken: true }, 409);
  const h = ix.holds[no];
  if (h && h.u > Date.now()) return json({ error: 'Somebody is adopting ' + nameOf(no) + ' right now. Pick another, or try again in 15 minutes.', taken: true }, 409);

  const meta = gift
    ? { nobody: no, nobody_name: nameOf(no), city, owner: owner || 'Anonymous', gift: '1', from: from || 'Somebody', note, to_email: toEmail }
    : { nobody: no, nobody_name: nameOf(no), city, owner: owner || 'Anonymous' };

  // Free Nobody (all of them for now, Christmas ones until Christmas): adopted at once, the link goes to the email given.
  const xm = isXmas(no);
  if (ALL_FREE || (xm && xmasFree())) {
    const email = clean(body.email, 120).toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Please give your email, so we can send you the link.' }, 400);
    // One IP address can take at most PER_IP_HOUR free Nobodies in an hour, so no script can empty the shelf.
    const ip = request.headers.get('CF-Connecting-IP') || '';
    const rlKey = 'rl:' + ip + ':' + Math.floor(Date.now() / 3600000);
    const rl = ip && PER_IP_HOUR ? parseInt(await env.NOBODIES.get(rlKey) || '0', 10) : 0;
    if (ip && PER_IP_HOUR && rl >= PER_IP_HOUR) return json({ error: 'That is ' + PER_IP_HOUR + ' Nobodies in one hour. Please come back in a while. They will still be here.' }, 429);
    // Gifts emailed straight to the receiver: at most GIFT_MAILS_PER_IP_DAY a day per IP, so nobody can use the shop to email strangers.
    const gmKey = 'gm:' + ip + ':' + today;
    const gm = toEmail && ip && GIFT_MAILS_PER_IP_DAY ? parseInt(await env.NOBODIES.get(gmKey) || '0', 10) : 0;
    if (toEmail && ip && GIFT_MAILS_PER_IP_DAY && gm >= GIFT_MAILS_PER_IP_DAY) return json({ error: 'We have emailed ' + GIFT_MAILS_PER_IP_DAY + ' gifts from you today. Leave their email empty and send the link yourself, on WhatsApp or any other way.' }, 429);
    // The count per email is kept either way. With FREE_PER_EMAIL set, one email can take at most that many in all: for itself or as gifts,
    // regular or Christmas. A Christmas Nobody taken before this rule (key xfree:) counts too.
    const got = await env.NOBODIES.get('free:' + email, 'json') || {};
    let count = got.n || 0;
    if (!got.x && await env.NOBODIES.get('xfree:' + email)) count += 1;
    if (FREE_PER_EMAIL && count >= FREE_PER_EMAIL) return json({ error: 'This email has already taken ' + FREE_PER_EMAIL + ' Nobodies, for itself or as gifts. That is the most one email can have. Leave some for others.' }, 409);
    const co = { id: 'free-' + crypto.randomUUID(), metadata: meta, customer_email: email };
    const r = await finalize(env, co, ix);
    await putIndex(env, ix);
    await env.NOBODIES.put('free:' + email, JSON.stringify({ n: count + 1, x: 1, t: Date.now() }));
    if (ip && PER_IP_HOUR) await env.NOBODIES.put(rlKey, String(rl + 1), { expirationTtl: 7200 });
    if (toEmail && ip && GIFT_MAILS_PER_IP_DAY) await env.NOBODIES.put(gmKey, String(gm + 1), { expirationTtl: 172800 });
    if (DAILY_MAX) await env.NOBODIES.put('day:' + today, String(dayCount + 1), { expirationTtl: 172800 });
    if (ctx) ctx.waitUntil(deliver(env, co, r, url.origin));
    return json({ ok: true, no, key: r.key });
  }

  if (!env.POLAR_TOKEN || !env.POLAR_PRODUCT_ID) return json({ error: 'Polar is not set up yet (POLAR_TOKEN / POLAR_PRODUCT_ID).' }, 500);
  const co = await polar(env, '/v1/checkouts/', {
    method: 'POST',
    body: JSON.stringify({
      products: [env.POLAR_PRODUCT_ID],
      success_url: url.origin + '/done?checkout_id={CHECKOUT_ID}',
      return_url: url.origin + '/no/' + pad(no),
      metadata: meta,
    }),
  });

  ix.holds[no] = { u: Date.now() + HOLD_MS, k: co.id };
  await putIndex(env, ix);
  return json({ url: co.url });
}

// ---------------------------------------------------------------- after payment
async function finalize(env, co, ix) {
  const no = parseInt(co.metadata && co.metadata.nobody, 10);
  if (!no) throw new Error('This checkout is not for a Nobody.');
  const key = await keyFor(co.id, no);
  const existing = await env.NOBODIES.get('own:' + no, 'json');
  if (existing && existing.checkout !== co.id) throw new Error('This Nobody already belongs to somebody else.');
  const md = co.metadata;
  const rec = existing || { key, checkout: co.id, o: clean(md.owner, 30) || 'Anonymous', c: clean(md.city, 40) || 'Somewhere', s: Date.now() };
  if (!existing && co.customer_email) rec.e = clean(co.customer_email, 120).toLowerCase();
  if (!existing && String(md.gift) === '1') { rec.g = 1; rec.f = clean(md.from, 30) || 'Somebody'; rec.m = clean(md.note, 200); rec.te = clean(md.to_email, 120); }
  if (!existing) await env.NOBODIES.put('own:' + no, JSON.stringify(rec));
  ix.owned[no] = { o: rec.o, c: rec.c, s: rec.s };
  delete ix.holds[no];
  return { no, key, rec, isNew: !existing };
}

async function done(env, url, ctx) {
  const id = url.searchParams.get('checkout_id');
  if (!id || !/^[A-Za-z0-9-]{8,80}$/.test(id)) return json({ error: 'Missing checkout id.' }, 400);
  const co = await polar(env, '/v1/checkouts/' + id);
  if (co.status === 'open' || co.status === 'confirmed') return json({ pending: true });
  if (co.status !== 'succeeded') return json({ failed: true, status: co.status });

  const ix = await getIndex(env);
  const r = await finalize(env, co, ix);
  await putIndex(env, ix);
  if (r.isNew) ctx.waitUntil(deliver(env, co, r, url.origin));
  return json({ ok: true, no: r.no, name: nameOf(r.no), key: r.key, gift: !!r.rec.g });
}

// ---------------------------------------------------------------- email
const CARE = `<p style="font-size:15px;font-weight:bold;margin:0 0 6px">Care instructions</p>
<p style="font-size:15px;line-height:1.6;color:#3a3833;margin:0 0 28px">Your Nobody does not eat. Please do not offer.<br>It lives in your phone. It will not mind.<br>It knows one command: Stay. It does this very well.<br>It cannot be returned. It has nowhere to go.</p>`;
const FOOT = `<p style="font-size:13px;color:#6a675f;margin:0">Drawn by Johnny. Assembled by a machine. · whoisjohnny.com · @whoisjohnny2020</p>`;
const btn = (href, label) => `<p style="margin:0 0 24px"><a href="${href}" style="display:inline-block;background:#151515;color:#f7f6f2;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:999px">${label}</a></p>`;
const page = inner => `<!doctype html><html><body style="margin:0;background:#f7f6f2;font-family:Arial,Helvetica,sans-serif;color:#151515"><div style="max-width:520px;margin:0 auto;padding:32px 24px"><p style="font-size:13px;color:#6a675f;margin:0 0 8px">WhoIsJohnny?</p>${inner}${FOOT}</div></body></html>`;
const linkLine = link => `<p style="font-size:13px;line-height:1.5;color:#6a675f;margin:0 0 28px;word-break:break-all">${link}</p>`;

// After an adoption: email the buyer, and the receiver if it is a gift with an email.
async function deliver(env, co, r, origin) {
  if (!env.RESEND_KEY) return;
  const link = origin + '/no/' + pad(r.no) + '?key=' + r.key, rec = r.rec, name = esc(nameOf(r.no)), lab = label(r.no);
  const jobs = [];
  if (rec.g) {
    if (co.customer_email) jobs.push(sendMail(env, co.customer_email, nameOf(r.no) + ' is ready to give.', page(
      `<h1 style="font-size:34px;line-height:1.05;margin:0 0 14px">${name} is ready to give.</h1>
<p style="font-size:17px;line-height:1.5;margin:0 0 20px">You gave ${name}, Nobody ${lab}, to ${esc(rec.o)}. It now lives in ${esc(rec.c)}, in the register and on the world map. ${rec.te ? 'We have emailed it to them.' : 'Send them the link below. Whoever has the link has ' + name + '.'} On the page they get pictures for Instagram, TikTok, Snapchat and Facebook, and an A4 poster and a 50 × 70 cm poster (19.7 × 27.6 in) to print at home or at a print shop.</p>
${btn(link, rec.te ? 'See the gift' : 'Open the gift link')}${linkLine(link)}`)));
    // The gift mail shows the giver's name ("Anna via WhoIsJohnny?") and replies go straight to the giver.
    const giver = String(rec.f || '').replace(/["<>\\\r\n@]/g, '').trim().slice(0, 30);
    const giftFrom = giver && giver !== 'Somebody' ? `"${giver} via WhoIsJohnny?" <${FROM_ADDR}>` : FROM;
    if (rec.te) jobs.push(sendMail(env, rec.te, esc(rec.f) === 'Somebody' ? 'Somebody gave you a Nobody.' : rec.f + ' gave you a Nobody.', page(
      `<h1 style="font-size:34px;line-height:1.05;margin:0 0 14px">${esc(rec.f)} gave you a Nobody.</h1>
<p style="font-size:17px;line-height:1.5;margin:0 0 18px">Meet ${name}, Nobody ${lab}. It exists once, and now it is yours. It lives in ${esc(rec.c)}, on the world map.</p>
${rec.m ? `<p style="font-size:18px;line-height:1.45;margin:0 0 22px;padding:16px 18px;background:#f1e9d8;border:2px solid #151515;border-radius:10px">“${esc(rec.m)}”<br><span style="font-size:13px;color:#6a675f">${esc(rec.f)}</span></p>` : ''}
${btn(link, 'Meet ' + name)}
<p style="font-size:15px;line-height:1.5;color:#3a3833;margin:0 0 6px">On the page you can save ${name} as pictures for Instagram, TikTok, Snapchat and Facebook, and as posters (PDF), A4 and 50 × 70 cm (19.7 × 27.6 in), to print at home or at a print shop. Set it as your profile picture and tag @whoisjohnny2020 on Instagram or TikTok, and we may share it. Keep this email: the button is your own link.</p>
${linkLine(link)}${CARE}`), co.customer_email || undefined, giftFrom));
  } else if (co.customer_email) {
    jobs.push(sendMail(env, co.customer_email, nameOf(r.no) + ' is yours.', page(
      `<h1 style="font-size:34px;line-height:1.05;margin:0 0 14px">${name} is yours.</h1>
<p style="font-size:17px;line-height:1.5;margin:0 0 20px">You adopted ${name}, Nobody ${lab}. It now lives in ${esc(rec.c)}, in the register and on the world map. Nobody else will ever have this one.</p>
${btn(link, 'Get the pictures')}
<p style="font-size:15px;line-height:1.5;color:#3a3833;margin:0 0 6px">On the page you get pictures for Instagram, TikTok, Snapchat and Facebook, an A4 poster and a 50 × 70 cm poster (PDF, 19.7 × 27.6 in) to print at home or at a print shop and hang up (matte paper, 200–250 g, actual size). Set it as your profile picture and tag @whoisjohnny2020 on Instagram or TikTok, and we may share it. Keep this email: the button is your own link.</p>
${linkLine(link)}${CARE}`)));
  }
  // A short note to us for every adoption.
  const row = (k, v) => v ? `<tr><td style="padding:4px 14px 4px 0;color:#6a675f;vertical-align:top">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>` : '';
  jobs.push(sendMail(env, env.NOTIFY_EMAIL || 'hello@whoisjohnny.com', (rec.g ? 'Gift: ' : 'Adopted: ') + nameOf(r.no) + ' (' + lab + ') → ' + rec.c, page(
    `<h1 style="font-size:28px;line-height:1.1;margin:0 0 16px">${name} ${rec.g ? 'was given away' : 'was adopted'}.</h1>
<table style="font-size:15px;line-height:1.4;border-collapse:collapse;margin:0 0 22px">
${row('Nobody', nameOf(r.no) + ', ' + lab)}${row(rec.g ? 'To' : 'Owner', rec.o)}${row('City', rec.c)}${row(rec.g ? 'From' : '', rec.g ? rec.f : '')}${row('Email', co.customer_email || '')}${row(rec.g ? 'Their email' : '', rec.te || '')}${row(rec.g ? 'Note' : '', rec.m || '')}${row('Time', new Date(rec.s).toISOString().replace('T', ' ').slice(0, 16) + ' UTC')}
</table>
${btn(origin + '/no/' + pad(r.no), 'See ' + name)}`), co.customer_email || undefined));
  await Promise.all(jobs.map(j => j.catch(() => {})));
}

async function sendMail(env, to, subject, html, replyTo, from) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.RESEND_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ from: from || FROM, to: [to], reply_to: replyTo || 'hello@whoisjohnny.com', subject, html }),
  });
  // If the API key is not allowed to send from the subdomain, send from the main address instead, so no mail is lost.
  if (!r.ok && (r.status === 403 || r.status === 422) && String(from || FROM).includes(FROM_ADDR)) {
    console.warn('Resend refused the subdomain sender (' + r.status + '), using the main address.');
    return sendMail(env, to, subject, html, replyTo, String(from || FROM).replace(FROM_ADDR, FALLBACK_ADDR));
  }
  if (!r.ok) throw new Error('Resend ' + r.status);
}

// ---------------------------------------------------------------- one Nobody
async function one(env, url) {
  const no = parseInt(url.searchParams.get('no'), 10);
  const key = url.searchParams.get('key') || '';
  const ix = await getIndex(env);
  if (!isXmas(no) && !(no >= 1 && no <= ix.max)) return json({ exists: false });
  const o = ix.owned[no];
  if (o) {
    let mine = false;
    let extra = {};
    if (key) {
      const rec = await env.NOBODIES.get('own:' + no, 'json');
      mine = !!(rec && rec.key === key);
      if (mine && rec.g) extra = { gift: true, from: rec.f, note: rec.m || '', toSent: !!rec.te };
    }
    return json({ exists: true, owned: true, owner: o.o, city: o.c, since: o.s, mine, ...extra });
  }
  if (isXmas(no) && !XMAS_ON) return json({ exists: false });
  if (isXmas(no) && !xmasOpen(no)) return json({ exists: true, owned: false, locked: true, door: adventDoor(no), opens: xmasOpenAt(no) });
  const h = ix.holds[no];
  return json({ exists: true, owned: false, held: !!(h && h.u > Date.now()), price: ALL_FREE || (isXmas(no) && xmasFree()) ? 0 : PRICE });
}

// ---------------------------------------------------------------- news signup
async function news(request, env) {
  const body = await request.json().catch(() => ({}));
  const email = clean(body.email, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'That does not look like an email address.' }, 400);
  await env.NOBODIES.put('news:' + email, JSON.stringify({ t: Date.now() }));
  return json({ ok: true });
}
