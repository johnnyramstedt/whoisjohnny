// /knows/card/quick-question-4821.png : the certificate as a picture,
// for link previews and for saving.

import { svgPng, x, fit } from '../../_lib/card.js';
import { read } from '../../../assets/knows.js';

export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url);
  const c = read(String(params.file || '').replace(/\.png$/, ''));
  if (!c) return new Response('Not found', { status: 404 });
  try {
    const png = await svgPng(env, url.origin, certSvg(c));
    return new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
  } catch (e) {
    return Response.redirect(url.origin + '/og-nobodies-free.png', 302);
  }
}

function certSvg({ b, type }) {
  const L = 530, W = 600, name = b.name + '.';
  const size = Math.min(...type.lines.map(l => fit(l, 50, W)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${b.paper}"/>
<rect x="22" y="22" width="1156" height="586" fill="none" stroke="#151515" stroke-width="4"/>
<rect x="34" y="34" width="1132" height="562" fill="none" stroke="#151515" stroke-width="1.5"/>
${b.svg.replace('<svg ', '<svg x="70" y="56" width="400" height="518" ')}
<g font-family="Instrument Sans" fill="#151515">
<text x="${L}" y="120" font-size="28" fill="#3a3833">This is to certify that</text>
<text x="${L}" y="${128 + fit(name, 110, W)}" font-size="${fit(name, 110, W)}" font-weight="600" letter-spacing="-3">${x(name)}</text>
<text x="${L}" y="292" font-size="28" fill="#3a3833">${x(b.label)}</text>
${type.lines.map((l, i) => `<text x="${L}" y="${386 + i * size * 1.25}" font-size="${size}" font-weight="600">${x(l)}</text>`).join('\n')}
<text x="${L}" y="552" font-size="24" fill="#3a3833">Everybody knows a Nobody. whoisjohnny.com</text>
</g>
</svg>`;
}
