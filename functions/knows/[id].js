// /knows/quick-question-4821 : one certificate.
// The same page as /knows/, but the link preview shows this Nobody.

import { read } from '../../assets/knows.js';

export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url), c = read(params.id);
  if (!c) return Response.redirect(url.origin + '/knows/', 302);
  const page = await env.ASSETS.fetch(new URL('/knows/', url.origin));
  const title = 'Somebody thinks this is you.';
  const desc = c.b.name + ', ' + c.b.label + '. ' + c.type.lines.join(' ');
  const set = v => ({ element(e) { e.setAttribute('content', v); } });
  return new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(title); } })
    .on('meta[name="description"]', set(desc))
    .on('meta[property="og:title"]', set(title))
    .on('meta[property="og:description"]', set(desc))
    .on('meta[property="og:image"]', set(url.origin + '/knows/card/' + c.id + '.png'))
    .on('meta[property="og:image:alt"]', set(desc))
    .transform(new Response(page.body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } }));
}
