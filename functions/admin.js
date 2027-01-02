// /admin?key=...  Everybody who took a Nobody, and who signed up for news. Only for Johnny.
// The key is not in the code, only its SHA-256 hash.
// /admin?key=...&csv=1 downloads the same list as a CSV file (opens in Excel and Google Sheets).
import { nameOf, label } from '../assets/nobody.js';
import { isAdmin, esc, H, listAll } from './_lib/admin.js';

const day = t => t ? new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : '';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const key = url.searchParams.get('key') || '';
  if (!await isAdmin(key)) return new Response('Not found', { status: 404, headers: H });
  const kv = env.NOBODIES, people = {};
  const P = e => people[e] || (people[e] = { email: e, nobodies: [], city: '', news: '', first: 0 });

  for (const k of await listAll(kv, 'own:')) {
    const no = parseInt(k.name.slice(4), 10); const r = await kv.get(k.name, 'json');
    if (!r || !r.e) continue;
    const p = P(r.e); p.nobodies.push(nameOf(no) + ' (' + label(no) + ')'); p.city = r.c || p.city;
    if (!p.first || r.s < p.first) p.first = r.s;
  }
  // People who got a text on the earlier version of the site.
  for (const k of await listAll(kv, 'tget:')) {
    const p = P(k.name.slice(5)); const m = k.metadata || await kv.get(k.name, 'json') || {};
    if (!p.first && m.t) p.first = m.t;
  }
  for (const k of await listAll(kv, 'news:')) {
    const e = k.name.slice(5); const r = await kv.get(k.name, 'json') || {};
    const p = P(e); p.news = day(r.t) || 'yes'; if (!p.first || (r.t && r.t < p.first)) p.first = r.t || p.first;
  }
  const rows = Object.values(people).sort((a, b) => (b.first || 0) - (a.first || 0));

  if (url.searchParams.get('csv')) {
    const q = v => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = ['Email,Nobodies,City,News sign-up,First seen'].concat(rows.map(r => [r.email, r.nobodies.join('; '), r.city, r.news, day(r.first)].map(q).join(','))).join('\n');
    return new Response('﻿' + csv, { headers: { ...H, 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="whoisjohnny-emails.csv"' } });
  }
  const tr = rows.map(r => `<tr><td>${esc(r.email)}</td><td>${esc(r.nobodies.join(', '))}</td><td>${esc(r.city)}</td><td>${esc(r.news)}</td><td>${esc(day(r.first))}</td></tr>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Admin · WhoIsJohnny?</title>
<style>body{font:15px Arial,sans-serif;margin:32px;color:#151515}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left;vertical-align:top}th{font-size:12px;color:#6a675f}</style>
<h1>Emails · ${rows.length}</h1><p><a href="?key=${encodeURIComponent(key)}&csv=1">Download CSV</a></p>
<table><tr><th>Email</th><th>Nobodies</th><th>City</th><th>News sign-up</th><th>First seen</th></tr>${tr}</table>`;
  return new Response(html, { headers: { ...H, 'content-type': 'text/html; charset=utf-8' } });
}
