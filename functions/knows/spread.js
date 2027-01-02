// /knows/spread?key=... : how the Nobodies travel. Only for Johnny: its own key, or the one to /admin. In Swedish.

import { read, TYPES } from '../../assets/knows.js';
import { canSeeSpread, countPrefix, esc, H, listAll } from '../_lib/admin.js';

const when = t => new Date(t).toLocaleString('sv-FI', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const SRC = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook', site: 'whoisjohnny.com' };
const page = (body, status = 200) => new Response(`<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Så sprids de</title>
<style>*{box-sizing:border-box;min-width:0}body{margin:0 auto;max-width:860px;padding:24px 20px 60px;background:#f7f6f2;color:#151515;font:17px/1.45 "Instrument Sans",Arial,sans-serif;color-scheme:light}
h1{font-size:clamp(34px,7vw,56px);line-height:1;letter-spacing:-.04em;margin:8px 0 12px}h2{font-size:24px;letter-spacing:-.02em;margin:40px 0 8px}p{margin:0 0 12px}.m{color:#6a675f;font-size:15px}
.n{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:16px 24px;border-top:2px solid;padding-top:14px;margin-top:24px}.n b{display:block;font-size:44px;line-height:1;letter-spacing:-.04em}
.r{padding:9px 0;border-bottom:1px solid #dcd9d0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px}.r i{grid-column:1/-1;height:8px;background:#e0261b;display:block}
ul{list-style:none;margin:0;padding:0}ul ul{margin-left:10px;padding-left:14px;border-left:2px solid #151515}li>div{padding:8px 0}li .m{display:block}.w{color:#6a675f}
input,button{font:inherit;padding:12px 16px;border:1.5px solid #151515;border-radius:10px;background:#fff;max-width:100%}button{background:#151515;color:#fff}</style>${body}</html>`, { status, headers: { ...H, 'content-type': 'text/html; charset=utf-8' } });

export async function onRequestGet({ request, env }) {
  const key = new URL(request.url).searchParams.get('key') || '';
  if (!await canSeeSpread(key)) return page(`<h1>Så sprids de</h1><p>${key ? 'Den nyckeln stämmer inte.' : 'Skriv in nyckeln för att se siffrorna.'}</p><form><label for="key">Nyckel</label><br><input id="key" name="key" type="password" autocomplete="current-password"> <button>Öppna</button></form>`, 404);
  if (!env.NOBODIES) return page('<h1>Databasen saknas</h1><p>Kopplingen NOBODIES finns inte här.</p>', 500);
  const [visits, sentKeys, openKeys] = await Promise.all(['v:', 's:', 'o:'].map(p => listAll(env.NOBODIES, countPrefix(request.url) + p)));

  const links = new Map();
  const at = (k, m) => links.get(k) || links.set(k, { code: k, c: read(m.c), t: m.t, sent: null, open: null, kids: [], depth: 1 }).get(k);
  for (const k of sentKeys) at(k.name.slice(5), k.metadata).sent = k.metadata;
  for (const k of openKeys) at(k.name.slice(5), k.metadata).open = k.metadata;
  for (const [k, l] of links) if (!l.c) links.delete(k);
  const roots = [];
  for (const l of links.values()) {
    const p = l.sent && links.get(l.sent.p);
    // A link that claims to be its own ancestor starts a chain of its own.
    let a = p, loop = false; for (let i = 0; a && !loop; i++) { loop = a === l || i > 200; a = a.sent && links.get(a.sent.p); }
    if (p && !loop) p.kids.push(l); else roots.push(l);
  }
  const all = [], stack = [...roots];
  while (stack.length) { const l = stack.pop(); all.push(l); for (const k of l.kids) { k.depth = l.depth + 1; stack.push(k); } }

  const sent = all.filter(l => l.sent), opened = all.filter(l => l.open), passed = opened.filter(l => l.kids.length);
  const longest = all.reduce((m, l) => Math.max(m, l.depth), 0);
  const src = {}; for (const v of visits) { const f = SRC[v.metadata.f] || 'Annat eller okänt'; src[f] = (src[f] || 0) + 1; }
  const fromTik = sent.filter(l => l.sent.f === 'tiktok').length;

  const title = opened.length ? `${passed.length} av ${opened.length} skickade en vidare` : sent.length ? 'Skickade, men ingen har öppnat än' : 'Ingen är skickad än';
  const types = TYPES.map(t => ({ t, s: sent.filter(l => l.c.type === t).length, p: passed.filter(l => l.c.type === t).length })).sort((a, b) => b.s - a.s), top = types[0].s || 1;
  const row = l => `<div><b>${esc(l.c.b.name)}</b> · ${esc(l.c.type.who)}<span class="m">${l.sent ? 'Skickad ' + when(l.sent.t) + (l.sent.f ? ' · via ' + SRC[l.sent.f] : '') + ' · ' : ''}${l.open ? 'öppnad ' + (l.open.n > 1 ? l.open.n + ' gånger' : when(l.open.t)) : 'inte öppnad än'}</span></div>`;
  const tree = (l, d) => `<li>${row(l)}${l.kids.length ? (d < 30 ? `<ul>${l.kids.sort((a, b) => a.t - b.t).map(k => tree(k, d + 1)).join('')}</ul>` : '<p class="m">Kedjan fortsätter.</p>') : ''}</li>`;
  const newest = roots.sort((a, b) => b.t - a.t);

  return page(`<p class="m">Everybody knows a Nobody</p><h1>${title}</h1>
<p>Målet för testet är minst 5 av 20. Räknat på länkar som någon har öppnat.</p>
<div class="n"><div><b>${sent.length}</b>skickade</div><div><b>${opened.length}</b>öppnade</div><div><b>${passed.length}</b>skickade vidare</div><div><b>${longest}</b>${longest === 1 ? 'led' : 'led i längsta kedjan'}</div></div>
<h2>Besök utan en väns länk</h2>${Object.entries(src).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="r"><span>${k}</span><b>${n}</b></div>`).join('') || '<p class="m">Inga än.</p>'}
<p class="m" style="margin-top:10px">${fromTik} ${fromTik === 1 ? 'länk' : 'länkar'} skickades av någon som kom från TikTok.</p>
<h2>Typerna</h2>${types.map(x => `<div class="r"><span>${esc(x.t.who)}</span><span>${x.s} skickade, ${x.p} vidare</span>${x.s ? `<i style="width:${Math.round(x.s / top * 100)}%"></i>` : ''}</div>`).join('')}
<h2>Kedjorna</h2><ul>${newest.slice(0, 100).map(l => tree(l, 1)).join('') || '<li class="m">Här växer kedjorna fram när du har skickat den första.</li>'}</ul>
${newest.length > 100 ? `<p class="m">De 100 senaste av ${newest.length} kedjor visas.</p>` : ''}
<h2>Så räknas det</h2><p class="m">Skickad betyder att någon tryckte på WhatsApp eller Copy link, även om de ångrade sig sedan. Öppnad betyder att länken öppnades på riktigt; WhatsApps förhandsbild räknas inte. Öppnar du din egen länk räknas det också. Nya händelser kan dröja någon minut. Inga namn, nummer eller IP-adresser sparas, och allt raderas efter ett år.</p>`);
}
